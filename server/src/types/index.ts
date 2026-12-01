export type Role = 'CITIZEN' | 'STAFF' | 'ADMIN' | 'SUPER_ADMIN';

export type ComplaintCategory =
  | 'POTHOLE'
  | 'GARBAGE_ACCUMULATION'
  | 'WATER_LEAKAGE'
  | 'BROKEN_STREETLIGHT'
  | 'DRAINAGE_PROBLEM'
  | 'DAMAGED_INFRASTRUCTURE'
  | 'OTHER';

export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'AI_ANALYSIS'
  | 'PENDING_REVIEW'
  | 'VERIFIED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REJECTED'
  | 'REOPENED';

export type NotificationType =
  | 'STATUS_UPDATE'
  | 'ASSIGNMENT'
  | 'PRIORITY_ESCALATION'
  | 'COMMENT'
  | 'SYSTEM_ALERT';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  phoneNumber?: string;
  role: Role;
  avatarUrl?: string;
  isActive: boolean;
  departmentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  nameHindi?: string;
  description?: string;
  email?: string;
  phone?: string;
  headName?: string;
  slaHours: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintImage {
  id: string;
  complaintId: string;
  url: string;
  publicId?: string;
  caption?: string;
  isResolution: boolean;
  createdAt: string;
}

export interface ComplaintAssignment {
  id: string;
  complaintId: string;
  staffId: string;
  assignedById: string;
  notes?: string;
  isActive: boolean;
  assignedAt: string;
  unassignedAt?: string;
}

export interface ComplaintStatusHistory {
  id: string;
  complaintId: string;
  fromStatus: ComplaintStatus | null;
  toStatus: ComplaintStatus;
  changedById: string;
  notes?: string;
  createdAt: string;
}

export interface DetectedObject {
  label: string;
  confidence: number;
  box_2d: number[];
  area_ratio: number;
  severity_assessment: string;
}

export interface PriorityFactor {
  factor_name: string;
  weight: number;
  contribution: string;
}

export interface AiPrediction {
  id: string;
  complaintId: string;
  modelVersion: string;
  predictedCategory: ComplaintCategory;
  categoryConfidence: number;
  detectedObjects: DetectedObject[];
  predictedPriority: ComplaintPriority;
  priorityConfidence: number;
  priorityFactors: PriorityFactor[];
  similarityScore?: number;
  duplicateCandidateId?: string;
  aiSummary?: string;
  isOverridden: boolean;
  overriddenById?: string;
  overrideReason?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  complaintId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Feedback {
  id: string;
  complaintId: string;
  citizenId: string;
  rating: number;
  comments?: string;
  createdAt: string;
}

export interface RefreshToken {
  id: string;
  token: string;
  userId: string;
  isRevoked: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface WorkDoneReport {
  actionTaken: string;
  notes: string;
  staffName?: string;
  staffRole?: string;
  evidenceImageUrl?: string;
  completedAt: string;
  equipmentUsed?: string[];
  materialsUsed?: string;
}

export interface Complaint {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  citizenId: string;
  departmentId?: string;
  latitude: number;
  longitude: number;
  address?: string;
  landmark?: string;
  city?: string;
  postalCode?: string;
  zone?: string;
  wardNumber?: string;
  isDuplicate: boolean;
  parentComplaintId?: string;
  isMerged?: boolean;
  mergedIntoComplaintId?: string;
  upvotesCount: number;
  reopenCount: number;
  reopenReason?: string;
  resolutionNotes?: string;
  workDoneReport?: WorkDoneReport;
  resolvedAt?: string;
  slaDeadline?: string;
  createdAt: string;
  updatedAt: string;
  // Included relations in responses
  citizen?: { id: string; fullName: string; email: string; phoneNumber?: string };
  department?: Department;
  images?: ComplaintImage[];
  assignments?: ComplaintAssignment[];
  statusHistory?: ComplaintStatusHistory[];
  aiPrediction?: AiPrediction;
}

export interface AuthUserPayload {
  id: string;
  email: string;
  role: Role;
  fullName: string;
  departmentId?: string;
}
