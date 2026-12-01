import { hashPassword } from '../utils/security.ts';
import fs from 'fs';
import path from 'path';
import type {
  User,
  Department,
  Complaint,
  ComplaintImage,
  ComplaintAssignment,
  ComplaintStatusHistory,
  AiPrediction,
  Notification,
  Feedback,
  RefreshToken,
  Role,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  WorkDoneReport
} from '../types/index.ts';

const LOCAL_DB_PATH = fs.existsSync(path.join(process.cwd(), 'data', 'civic_db.json'))
  ? path.join(process.cwd(), 'data', 'civic_db.json')
  : path.join(process.cwd(), 'server', 'data', 'civic_db.json');

const DB_WRITE_PATH = process.env.VERCEL
  ? path.join('/tmp', 'civic_db.json')
  : path.join(process.cwd(), 'data', 'civic_db.json');

const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const KV_KEY = 'civicpulse_db_v1';

class DatabaseStore {
  users: Map<string, User> = new Map();
  departments: Map<string, Department> = new Map();
  complaints: Map<string, Complaint> = new Map();
  complaintImages: Map<string, ComplaintImage> = new Map();
  complaintAssignments: Map<string, ComplaintAssignment> = new Map();
  complaintStatusHistories: Map<string, ComplaintStatusHistory> = new Map();
  aiPredictions: Map<string, AiPrediction> = new Map();
  notifications: Map<string, Notification> = new Map();
  feedbacks: Map<string, Feedback> = new Map();
  refreshTokens: Map<string, RefreshToken> = new Map();
  private lastDiskMtimeMs = 0;

  constructor() {
    this.seedInitialData();
    this.loadFromDisk();
  }

  private serializeDump() {
    return {
      users: Array.from(this.users.entries()),
      departments: Array.from(this.departments.entries()),
      complaints: Array.from(this.complaints.entries()),
      complaintImages: Array.from(this.complaintImages.entries()),
      complaintAssignments: Array.from(this.complaintAssignments.entries()),
      complaintStatusHistories: Array.from(this.complaintStatusHistories.entries()),
      aiPredictions: Array.from(this.aiPredictions.entries()),
      notifications: Array.from(this.notifications.entries()),
      feedbacks: Array.from(this.feedbacks.entries()),
    };
  }

  private applyDump(data: any) {
    if (!data || typeof data !== 'object') return;
    if (Array.isArray(data.users)) {
      data.users.forEach(([k, v]: [string, User]) => this.users.set(k, v));
    }
    if (Array.isArray(data.complaints)) {
      data.complaints.forEach(([k, v]: [string, Complaint]) => this.complaints.set(k, v));
    }
    if (Array.isArray(data.complaintStatusHistories)) {
      data.complaintStatusHistories.forEach(([k, v]: [string, ComplaintStatusHistory]) =>
        this.complaintStatusHistories.set(k, v)
      );
    }
    if (Array.isArray(data.complaintAssignments)) {
      data.complaintAssignments.forEach(([k, v]: [string, ComplaintAssignment]) =>
        this.complaintAssignments.set(k, v)
      );
    }
    if (Array.isArray(data.complaintImages)) {
      data.complaintImages.forEach(([k, v]: [string, ComplaintImage]) =>
        this.complaintImages.set(k, v)
      );
    }
    if (Array.isArray(data.aiPredictions)) {
      data.aiPredictions.forEach(([k, v]: [string, AiPrediction]) =>
        this.aiPredictions.set(k, v)
      );
    }
    if (Array.isArray(data.notifications)) {
      data.notifications.forEach(([k, v]: [string, Notification]) =>
        this.notifications.set(k, v)
      );
    }
    if (Array.isArray(data.feedbacks)) {
      data.feedbacks.forEach(([k, v]: [string, Feedback]) => this.feedbacks.set(k, v));
    }
  }

  public saveToDisk() {
    try {
      const dump = this.serializeDump();
      fs.mkdirSync(path.dirname(DB_WRITE_PATH), { recursive: true });
      fs.writeFileSync(DB_WRITE_PATH, JSON.stringify(dump, null, 2), 'utf8');
      this.lastDiskMtimeMs = fs.statSync(DB_WRITE_PATH).mtimeMs;
    } catch (err) {
      // In tests or restricted envs, fail silently
    }
  }

  public async ensureReady(): Promise<void> {
    if (KV_URL && KV_TOKEN) {
      try {
        const res = await fetch(`${KV_URL}/get/${KV_KEY}`, {
          headers: { Authorization: `Bearer ${KV_TOKEN}` },
        });
        if (res.ok) {
          const json: any = await res.json();
          if (json?.result) {
            const parsed = typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
            this.applyDump(parsed);
            return;
          }
        }
      } catch {
        // Fallback cleanly to local/tmp file store
      }
    }

    try {
      if (process.env.VERCEL && fs.existsSync(DB_WRITE_PATH)) {
        const stat = fs.statSync(DB_WRITE_PATH);
        if (stat.mtimeMs > this.lastDiskMtimeMs) {
          const raw = fs.readFileSync(DB_WRITE_PATH, 'utf8');
          this.applyDump(JSON.parse(raw));
          this.lastDiskMtimeMs = stat.mtimeMs;
        }
      }
    } catch {
      // ignore read errors
    }
  }

  public async saveChanges(): Promise<void> {
    this.saveToDisk();
    if (KV_URL && KV_TOKEN) {
      try {
        const serialized = JSON.stringify(this.serializeDump());
        await fetch(`${KV_URL}/set/${KV_KEY}`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${KV_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(serialized),
        });
      } catch {
        // Ignore transient remote sync failure
      }
    }
  }

  private loadFromDisk() {
    try {
      const readPath = process.env.VERCEL && fs.existsSync(DB_WRITE_PATH)
        ? DB_WRITE_PATH
        : LOCAL_DB_PATH;
      if (fs.existsSync(readPath)) {
        const raw = fs.readFileSync(readPath, 'utf8');
        this.applyDump(JSON.parse(raw));
        this.lastDiskMtimeMs = fs.statSync(readPath).mtimeMs;
      }
    } catch (err) {
      // fallback to initial seed
    }
  }

  private seedInitialData() {
    const now = new Date().toISOString();
    const defaultPassword = hashPassword('Password123!');

    // 1. Seed Ghaziabad Nagar Nigam Departments
    const depts: Department[] = [
      {
        id: 'dept-roads-001',
        code: 'GNN-ROADS',
        name: 'Civil Works & Road Maintenance (PWD)',
        nameHindi: 'निर्माण एवं सड़क अनुरक्षण अनुभाग',
        description: 'सड़कों के गड्ढों की मरम्मत, डामरीकरण, मुख्य मार्गों का सुदृढ़ीकरण एवं खतरनाक सड़क अवरोधों का त्वरित निस्तारण।',
        email: 'roads@ghaziabad.gov.in',
        phone: '0120-2790011',
        headName: 'Er. एन. के. चौधरी (अधिशासी अभियंता निर्माण)',
        slaHours: 24,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'dept-sanitation-002',
        code: 'GNN-SANI',
        name: 'Municipal Health & Solid Waste Management',
        nameHindi: 'नगर स्वास्थ्य एवं ठोस अपशिष्ट प्रबंधन विभाग',
        description: 'डोर-टू-डोर कूड़ा उठान, सार्वजनिक डलाबघरों की सफाई, अवैध कचरा संचय निस्तारण व स्वच्छ गाज़ियाबाद अभियान।',
        email: 'health@ghaziabad.gov.in',
        phone: '0120-2790012',
        headName: 'डॉ. मिथिलेश कुमार (नगर स्वास्थ्य अधिकारी)',
        slaHours: 12,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'dept-water-003',
        code: 'GNN-WATER',
        name: 'Ghaziabad Jal Kal Vibhag (Water Supply)',
        nameHindi: 'जलकल विभाग (पेयजल आपूर्ति एवं सीवरेज)',
        description: 'शुद्ध पेयजल आपूर्ति, राइजिंग मेन पाइपलाइन लीकेज मरम्मत, ट्यूबवेल मोटर खराबी एवं सीवर ओवरफ्लो समाधान।',
        email: 'jalkal@ghaziabad.gov.in',
        phone: '0120-2790013',
        headName: 'Er. आनंद त्रिपाठी (महाप्रबंधक जलकल)',
        slaHours: 12,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'dept-lighting-004',
        code: 'GNN-LIGHT',
        name: 'Street Lighting & Electrical Division',
        nameHindi: 'पथ प्रकाश एवं विद्युत अनुभाग',
        description: 'एलईडी स्ट्रीटलाइट सुधार, अंधेरे मार्गों पर नई लाइट व्यवस्था, झुके विद्युत पोल एवं नंगे तारों का सुरक्षित निस्तारण।',
        email: 'lighting@ghaziabad.gov.in',
        phone: '0120-2790014',
        headName: 'Er. वी. पी. सिंह (सहायक अभियंता पथ प्रकाश)',
        slaHours: 24,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'dept-drainage-005',
        code: 'GNN-DRAN',
        name: 'Stormwater Drainage & Flood Management',
        nameHindi: 'जल निकासी एवं नाला प्रबंधन अनुभाग',
        description: 'मुख्य नालों की डीसिल्टिंग, जलनिकासी अवरोधों की सफाई, बरसात में जलभराव नियंत्रण एवं पम्पिंग स्टेशन संचालन।',
        email: 'drainage@ghaziabad.gov.in',
        phone: '0120-2790015',
        headName: 'Er. संजय त्यागी (अधिशासी अभियंता जलनिकासी)',
        slaHours: 24,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'dept-encroachment-006',
        code: 'GNN-ENCR',
        name: 'Anti-Encroachment & Enforcement Squad',
        nameHindi: 'अतिक्रमण निवारण एवं प्रवर्तन दल',
        description: 'फुटपाथ एवं मुख्य सड़कों से अवैध अतिक्रमण हटाना, सार्वजनिक मार्ग सुगम बनाना एवं संपत्ति सुरक्षा।',
        email: 'enforcement@ghaziabad.gov.in',
        phone: '0120-2790016',
        headName: 'कर्नल एस. के. शर्मा (प्रभारी प्रवर्तन दल)',
        slaHours: 48,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ];

    depts.forEach((d) => this.departments.set(d.id, d));

    // 2. Seed Ghaziabad Nagar Nigam Accounts (Citizen, Staff, Admin, Super Admin)
    const users: User[] = [
      {
        id: 'usr-citizen-001',
        email: 'citizen@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'राहुल वर्मा (Rahul Verma)',
        phoneNumber: '+91 98180 12345',
        role: 'CITIZEN',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-staff-001',
        email: 'officer.pwd@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'Er. आलोक शर्मा (AE, PWD सिविल निर्माण, कवि नगर ज़ोन)',
        phoneNumber: '+91 98180 67890',
        role: 'STAFF',
        departmentId: 'dept-roads-001',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-staff-002',
        email: 'officer.health@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'राजेश यादव (सफाई व स्वास्थ्य निरीक्षक, वसुंधरा ज़ोन)',
        phoneNumber: '+91 98180 67891',
        role: 'STAFF',
        departmentId: 'dept-sanitation-002',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-staff-003',
        email: 'officer.lighting@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'Er. पूजा वर्मा (JE, स्ट्रीट लाइट व विद्युत अनुभाग, सिटी ज़ोन)',
        phoneNumber: '+91 98180 67892',
        role: 'STAFF',
        departmentId: 'dept-lighting-004',
        avatarUrl: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-staff-004',
        email: 'officer.water@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'सुनील कुमार (सुपरवाइजर, जल कल व सीवर शाखा, विजयनगर ज़ोन)',
        phoneNumber: '+91 98180 67893',
        role: 'STAFF',
        departmentId: 'dept-water-003',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-staff-005',
        email: 'officer.encroach@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'अमित सिंह (उप-निरीक्षक, अतिक्रमण रोधी दस्ता, मोहन नगर ज़ोन)',
        phoneNumber: '+91 98180 67894',
        role: 'STAFF',
        departmentId: 'dept-encroachment-006',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-staff-006',
        email: 'officer.horticulture@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'दीपक भारद्वाज (उद्यान निरीक्षक व पर्यावरण दल, कवि नगर ज़ोन)',
        phoneNumber: '+91 98180 67895',
        role: 'STAFF',
        departmentId: 'dept-roads-001',
        avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-staff-007',
        email: 'officer.roads.vijay@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'Er. विकास राणा (JE, लोक निर्माण अनुरक्षण, विजयनगर ज़ोन)',
        phoneNumber: '+91 98180 67896',
        role: 'STAFF',
        departmentId: 'dept-roads-001',
        avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-staff-008',
        email: 'officer.drainage@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'मनोज तिवारी (नाला सफाई व जल निकासी सुपरवाइजर, मोहन नगर ज़ोन)',
        phoneNumber: '+91 98180 67897',
        role: 'STAFF',
        departmentId: 'dept-drainage-005',
        avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-admin-001',
        email: 'admin@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'प्रभारी अधिकारी (जन सुनवाई कक्ष व केंद्रीय कंट्रोल रूम, नवयुग मार्केट)',
        phoneNumber: '+91 98180 99999',
        role: 'ADMIN',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'usr-superadmin-001',
        email: 'commissioner@ghaziabad.gov.in',
        passwordHash: defaultPassword,
        fullName: 'नगर आयुक्त (Municipal Commissioner, GNN)',
        phoneNumber: '+91 98180 00000',
        role: 'SUPER_ADMIN',
        avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ];

    users.forEach((u) => this.users.set(u.id, u));

    // Demo complaints, images, and assignments removed.
    // Complaints database starts clean; only manually registered complaints by users are stored.
  }
}

export const db = new DatabaseStore();
