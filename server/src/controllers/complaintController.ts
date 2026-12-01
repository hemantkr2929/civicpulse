import type { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/inMemoryDb.ts';
import { aiClient } from '../services/aiClient.ts';
import { calculateDistanceMeters } from '../utils/security.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import type {
  Complaint,
  ComplaintStatus,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintImage,
  ComplaintStatusHistory,
  AiPrediction,
  Notification
} from '../types/index.ts';

function buildComplaintResponse(c: Complaint): any {
  const citizen = db.users.get(c.citizenId);
  const department = c.departmentId ? db.departments.get(c.departmentId) : undefined;
  
  const images: ComplaintImage[] = [];
  for (const img of db.complaintImages.values()) {
    if (img.complaintId === c.id) images.push(img);
  }

  const assignments = [];
  for (const asg of db.complaintAssignments.values()) {
    if (asg.complaintId === c.id) {
      const staffUser = db.users.get(asg.staffId);
      assignments.push({
        ...asg,
        staff: staffUser
          ? {
              id: staffUser.id,
              fullName: staffUser.fullName,
              email: staffUser.email,
              phoneNumber: staffUser.phoneNumber,
              departmentId: staffUser.departmentId,
            }
          : undefined,
      });
    }
  }

  const statusHistory: any[] = [];
  for (const h of db.complaintStatusHistories.values()) {
    if (h.complaintId === c.id) {
      const changedUser = db.users.get(h.changedById);
      statusHistory.push({
        ...h,
        changedBy: changedUser ? { id: changedUser.id, fullName: changedUser.fullName, role: changedUser.role } : undefined,
      });
    }
  }
  statusHistory.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  let aiPrediction: AiPrediction | undefined;
  for (const aip of db.aiPredictions.values()) {
    if (aip.complaintId === c.id) {
      aiPrediction = aip;
      break;
    }
  }

  return {
    ...c,
    citizen: citizen ? { id: citizen.id, fullName: citizen.fullName, email: citizen.email, phoneNumber: citizen.phoneNumber } : undefined,
    department,
    images,
    assignments,
    statusHistory,
    aiPrediction,
  };
}

export const createComplaint = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    let citizenId = req.user?.id;
    const {
      title,
      description,
      category,
      latitude,
      longitude,
      address,
      landmark,
      city,
      postalCode,
      imageUrl,
      reportedSeverity,
      citizenName,
      citizenPhone,
    } = req.body;

    // Allow anonymous / non-logged-in citizen to register complaints
    if (!citizenId) {
      if (citizenName || citizenPhone) {
        const guestId = `usr-guest-${uuidv4().slice(0, 6)}`;
        db.users.set(guestId, {
          id: guestId,
          email: `${guestId}@citizen.guest`,
          passwordHash: '',
          fullName: citizenName || 'सजग नागरिक (Citizen)',
          phoneNumber: citizenPhone || '',
          role: 'CITIZEN',
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        citizenId = guestId;
      } else {
        citizenId = 'usr-citizen-001';
      }
    }

    if (!title || !description || latitude === undefined || longitude === undefined) {
      res.status(400).json({ success: false, message: 'Title, description, latitude, and longitude are required.' });
      return;
    }

    const latVal = parseFloat(latitude);
    const lonVal = parseFloat(longitude);

    // 1. Strict Duplicate Check: If an active complaint for this category exists within ~150 meters, reject creation!
    let existingActiveDuplicate: any = null;
    for (const c of db.complaints.values()) {
      if (c.status === 'CLOSED' || c.status === 'REJECTED' || c.isMerged) continue;
      if (c.category === category) {
        const dLat = (c.latitude - latVal) * 111000;
        const dLon = (c.longitude - lonVal) * 111000 * Math.cos((latVal * Math.PI) / 180);
        const dist = Math.hypot(dLat, dLon);

        if (dist <= 150) {
          const img = Array.from(db.complaintImages.values()).find((im) => im.complaintId === c.id);
          existingActiveDuplicate = {
            id: c.id,
            ticketNumber: c.ticketNumber,
            title: c.title,
            category: c.category,
            status: c.status,
            address: c.address,
            zone: c.zone,
            createdAt: c.createdAt,
            distanceMeters: Math.round(dist),
            imageUrl: img?.url,
          };
          break;
        }
      }
    }

    if (existingActiveDuplicate && !req.body.forceCreate) {
      res.status(409).json({
        success: false,
        isDuplicate: true,
        message: 'A complaint for this location and hazard has already been registered.',
        messageHindi: 'यह समस्या इस स्थान पर पहले से दर्ज है। दोहराव रोकने के लिए नई शिकायत दर्ज नहीं की जा सकती।',
        existingComplaint: existingActiveDuplicate,
      });
      return;
    }

    // Generate unique non-colliding ticket number
    const existingTickets = new Set(Array.from(db.complaints.values()).map((c) => c.ticketNumber));
    let nextSeq = db.complaints.size + 1;
    let ticketNumber = `GNN-2026-${String(nextSeq).padStart(3, '0')}`;
    while (existingTickets.has(ticketNumber)) {
      nextSeq += 1;
      ticketNumber = `GNN-2026-${String(nextSeq).padStart(3, '0')}`;
    }
    const complaintId = `cmp-${uuidv4().slice(0, 8)}`;
    const now = new Date().toISOString();

    // Map department according to category or user selection
    let matchedDepartmentId: string | undefined = req.body.departmentId;
    if (!matchedDepartmentId) {
      const catToDeptCode: Record<string, string> = {
        POTHOLE: 'GNN-ROADS',
        GARBAGE_ACCUMULATION: 'GNN-SANI',
        WATER_LEAKAGE: 'GNN-WATER',
        BROKEN_STREETLIGHT: 'GNN-LIGHT',
        DRAINAGE_PROBLEM: 'GNN-DRAIN',
        DAMAGED_INFRASTRUCTURE: 'GNN-ROADS',
      };
      const targetDeptCode = catToDeptCode[category || 'OTHER'];
      for (const d of db.departments.values()) {
        if (d.code === targetDeptCode) {
          matchedDepartmentId = d.id;
          break;
        }
      }
    }

    // Determine Ghaziabad Nagar Nigam Zone based on coordinates
    let detectedZone = req.body.zone;
    if (!detectedZone) {
      const latVal = parseFloat(latitude);
      const lonVal = parseFloat(longitude);
      if (lonVal <= 77.38) {
        detectedZone = 'वसुंधरा ज़ोन (Vasundhara Zone)';
      } else if (latVal >= 28.69) {
        detectedZone = 'कवि नगर ज़ोन (Kavi Nagar Zone)';
      } else if (latVal <= 28.65 && lonVal >= 77.42) {
        detectedZone = 'विजयनगर ज़ोन (Vijay Nagar Zone)';
      } else if (lonVal <= 77.41) {
        detectedZone = 'मोहन नगर ज़ोन (Mohan Nagar Zone)';
      } else {
        detectedZone = 'सिटी ज़ोन (City Zone - Navyug Market)';
      }
    }

    // Prepare existing complaints for duplicate checking
    const existingList = Array.from(db.complaints.values()).map((c) => ({
      id: c.id,
      ticketNumber: c.ticketNumber,
      title: c.title,
      description: c.description,
      category: c.category,
      latitude: c.latitude,
      longitude: c.longitude,
    }));

    // Trigger AI Multi-Stage Vision & Urgency Pipeline
    const aiAnalysis = await aiClient.analyzeComplaint({
      title,
      description,
      category,
      imageUrl,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      reportedSeverity: reportedSeverity ? parseInt(reportedSeverity, 10) : 3,
      existingComplaints: existingList,
    });

    const finalCategory: ComplaintCategory = category || aiAnalysis.predictedCategory;
    const finalPriority: ComplaintPriority = aiAnalysis.predictedPriority;

    const newComplaint: Complaint = {
      id: complaintId,
      ticketNumber,
      title,
      description,
      category: finalCategory,
      priority: finalPriority,
      status: 'SUBMITTED',
      citizenId,
      departmentId: matchedDepartmentId,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      address: address || 'गाज़ियाबाद नगर निगम क्षेत्र (GPS Location)',
      landmark,
      city: 'गाज़ियाबाद (Ghaziabad)',
      zone: detectedZone,
      wardNumber: req.body.wardNumber || 'नगर निगम वार्ड',
      postalCode: postalCode || '201001',
      isDuplicate: aiAnalysis.isDuplicate,
      parentComplaintId: aiAnalysis.duplicateCandidateId,
      upvotesCount: 0,
      reopenCount: 0,
      slaDeadline: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
      createdAt: now,
      updatedAt: now,
    };

    db.complaints.set(newComplaint.id, newComplaint);

    // Attach image
    if (imageUrl) {
      const imgId = `img-${uuidv4().slice(0, 8)}`;
      db.complaintImages.set(imgId, {
        id: imgId,
        complaintId,
        url: imageUrl,
        caption: 'Citizen uploaded evidence photo',
        isResolution: false,
        createdAt: now,
      });
    }

    // Attach AI Prediction record
    const aipId = `aip-${uuidv4().slice(0, 8)}`;
    db.aiPredictions.set(aipId, {
      id: aipId,
      complaintId,
      modelVersion: aiAnalysis.modelVersion,
      predictedCategory: aiAnalysis.predictedCategory,
      categoryConfidence: aiAnalysis.categoryConfidence,
      detectedObjects: aiAnalysis.detectedObjects,
      predictedPriority: aiAnalysis.predictedPriority,
      priorityConfidence: aiAnalysis.priorityConfidence,
      priorityFactors: aiAnalysis.priorityFactors,
      similarityScore: aiAnalysis.similarityScore,
      duplicateCandidateId: aiAnalysis.duplicateCandidateId,
      aiSummary: aiAnalysis.aiSummary,
      isOverridden: false,
      createdAt: now,
    });

    // Record initial status history
    const historyId = `csh-${uuidv4().slice(0, 8)}`;
    db.complaintStatusHistories.set(historyId, {
      id: historyId,
      complaintId,
      fromStatus: null,
      toStatus: 'SUBMITTED',
      changedById: citizenId,
      notes: 'Complaint submitted with GPS coordinates and photographic evidence.',
      createdAt: now,
    });

    // Add status history for AI analysis step
    const aiHistoryId = `csh-${uuidv4().slice(0, 8)}`;
    db.complaintStatusHistories.set(aiHistoryId, {
      id: aiHistoryId,
      complaintId,
      fromStatus: 'SUBMITTED',
      toStatus: 'AI_ANALYSIS',
      changedById: citizenId,
      notes: `AI Analyzed: Predicted category ${aiAnalysis.predictedCategory} (${Math.round(aiAnalysis.categoryConfidence * 100)}%), Priority ${aiAnalysis.predictedPriority}. ${aiAnalysis.isDuplicate ? 'Potential duplicate flagged.' : 'Unique report verified.'}`,
      createdAt: new Date(Date.now() + 1000).toISOString(),
    });

    // Transition state to PENDING_REVIEW or VERIFIED
    newComplaint.status = aiAnalysis.isDuplicate ? 'PENDING_REVIEW' : 'VERIFIED';
    db.complaints.set(newComplaint.id, newComplaint);

    // Notify citizen
    const notifId = `notif-${uuidv4().slice(0, 8)}`;
    db.notifications.set(notifId, {
      id: notifId,
      userId: citizenId,
      title: `Complaint Registered: ${ticketNumber}`,
      message: `Your report has been registered and assigned priority ${finalPriority}. Status: ${newComplaint.status}.`,
      type: 'STATUS_UPDATE',
      complaintId,
      isRead: false,
      createdAt: now,
    });

    await db.saveChanges();

    res.status(201).json({
      success: true,
      message: 'Complaint submitted and registered successfully.',
      data: buildComplaintResponse(newComplaint),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create complaint.' });
  }
};

export const getComplaints = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      status,
      category,
      priority,
      departmentId,
      search,
      citizenId,
      onlyAssignedToMe,
      page = '1',
      limit = '500',
    } = req.query;

    let items = Array.from(db.complaints.values());

    // If citizen role and requesting personal complaints
    if (citizenId) {
      items = items.filter((c) => c.citizenId === citizenId);
    } else if (req.user?.role === 'CITIZEN' && req.query.scope !== 'public' && req.query.all !== 'true') {
      items = items.filter((c) => c.citizenId === req.user!.id);
    }

    // If staff user requesting their assignments
    if (req.user?.role === 'STAFF') {
      if (onlyAssignedToMe === 'true') {
        const assignedComplaintIds = new Set<string>();
        for (const asg of db.complaintAssignments.values()) {
          if (asg.staffId === req.user.id && asg.isActive) {
            assignedComplaintIds.add(asg.complaintId);
          }
        }
        items = items.filter((c) => assignedComplaintIds.has(c.id));
      } else if (req.user.departmentId) {
        items = items.filter((c) => c.departmentId === req.user!.departmentId);
      }
    }

    if (status) {
      items = items.filter((c) => c.status === status);
    }
    if (category) {
      items = items.filter((c) => c.category === category);
    }
    if (priority) {
      items = items.filter((c) => c.priority === priority);
    }
    if (departmentId) {
      items = items.filter((c) => c.departmentId === departmentId);
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      items = items.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.ticketNumber.toLowerCase().includes(q) ||
          (c.address && c.address.toLowerCase().includes(q))
      );
    }

    // Sort by newest
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 500;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedItems = items.slice(startIndex, startIndex + limitNum).map(buildComplaintResponse);

    res.status(200).json({
      success: true,
      data: paginatedItems,
      pagination: {
        total: items.length,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(items.length / limitNum),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getComplaintById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    let complaint: Complaint | undefined;

    // Search by ID or Ticket Number
    for (const c of db.complaints.values()) {
      if (c.id === id || c.ticketNumber === id) {
        complaint = c;
        break;
      }
    }

    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      data: buildComplaintResponse(complaint),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateComplaintStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, notes, resolutionNotes, resolutionImageUrl } = req.body;
    const userId = req.user!.id;
    const userRole = req.user!.role;

    const complaint = db.complaints.get(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    // Role-based permission checks
    if (userRole === 'CITIZEN' && status !== 'CLOSED' && status !== 'REOPENED') {
      res.status(403).json({
        success: false,
        message: 'Citizens are only authorized to mark tickets CLOSED or request REOPENED.',
      });
      return;
    }

    // Staff cannot close tickets; only reporting citizen can verify and close
    if (userRole === 'STAFF' && status === 'CLOSED') {
      res.status(403).json({
        success: false,
        message: 'Only the citizen who reported the problem can verify resolution and mark the ticket CLOSED.',
      });
      return;
    }

    // If complaint is already RESOLVED, staff cannot alter it; it is waiting for citizen action
    if (userRole === 'STAFF' && complaint.status === 'RESOLVED') {
      res.status(403).json({
        success: false,
        message: 'This complaint is already marked RESOLVED. Only the citizen can approve and mark it CLOSED or request to REOPEN.',
      });
      return;
    }

    const previousStatus = complaint.status;
    complaint.status = status as ComplaintStatus;
    complaint.updatedAt = new Date().toISOString();

    if (status === 'RESOLVED') {
      complaint.resolvedAt = new Date().toISOString();
      if (resolutionNotes) complaint.resolutionNotes = resolutionNotes;
      if (resolutionImageUrl) {
        const imgId = `img-${uuidv4().slice(0, 8)}`;
        db.complaintImages.set(imgId, {
          id: imgId,
          complaintId: complaint.id,
          url: resolutionImageUrl,
          caption: 'Resolution proof photo uploaded by staff',
          isResolution: true,
          createdAt: new Date().toISOString(),
        });
      }
    }

    if (status === 'CLOSED') {
      complaint.closedAt = new Date().toISOString();
    }

    db.complaints.set(complaint.id, complaint);

    // Record status history
    const historyId = `csh-${uuidv4().slice(0, 8)}`;
    db.complaintStatusHistories.set(historyId, {
      id: historyId,
      complaintId: complaint.id,
      fromStatus: previousStatus,
      toStatus: status as ComplaintStatus,
      changedById: userId,
      notes: notes || `Status updated from ${previousStatus} to ${status}.`,
      createdAt: new Date().toISOString(),
    });

    // Notify citizen
    const notifId = `notif-${uuidv4().slice(0, 8)}`;
    db.notifications.set(notifId, {
      id: notifId,
      userId: complaint.citizenId,
      title: `Ticket ${complaint.ticketNumber} Status: ${status}`,
      message: `Your complaint status has been transitioned to ${status}. ${notes ? `Note: ${notes}` : ''}`,
      type: 'STATUS_UPDATE',
      complaintId: complaint.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    await db.saveChanges();

    res.status(200).json({
      success: true,
      message: `Complaint status updated to ${status}.`,
      data: buildComplaintResponse(complaint),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const reopenComplaint = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { reopenReason, evidenceImageUrl } = req.body;
    const userId = req.user!.id;

    const complaint = db.complaints.get(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    if (complaint.citizenId !== userId && req.user!.role !== 'ADMIN' && req.user!.role !== 'SUPER_ADMIN') {
      res.status(403).json({ success: false, message: 'Only the reporting citizen can request to reopen this ticket.' });
      return;
    }

    complaint.status = 'REOPENED';
    complaint.reopenCount += 1;
    complaint.reopenReason = reopenReason;
    complaint.updatedAt = new Date().toISOString();

    db.complaints.set(complaint.id, complaint);

    if (evidenceImageUrl) {
      const imgId = `img-${uuidv4().slice(0, 8)}`;
      db.complaintImages.set(imgId, {
        id: imgId,
        complaintId: complaint.id,
        url: evidenceImageUrl,
        caption: 'Citizen uploaded reopen justification evidence',
        isResolution: false,
        createdAt: new Date().toISOString(),
      });
    }

    const historyId = `csh-${uuidv4().slice(0, 8)}`;
    db.complaintStatusHistories.set(historyId, {
      id: historyId,
      complaintId: complaint.id,
      fromStatus: 'RESOLVED',
      toStatus: 'REOPENED',
      changedById: userId,
      notes: `Ticket reopened by citizen. Reason: ${reopenReason}`,
      createdAt: new Date().toISOString(),
    });

    await db.saveChanges();

    res.status(200).json({
      success: true,
      message: 'Complaint reopened and flagged for department re-inspection.',
      data: buildComplaintResponse(complaint),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const upvoteComplaint = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const complaint = db.complaints.get(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    complaint.upvotesCount += 1;
    complaint.updatedAt = new Date().toISOString();
    db.complaints.set(complaint.id, complaint);
    await db.saveChanges();

    res.status(200).json({
      success: true,
      message: 'Complaint upvoted. Community urgency updated.',
      data: { upvotesCount: complaint.upvotesCount },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getNearbyComplaints = async (req: Request, res: Response): Promise<void> => {
  try {
    const { latitude, longitude, radiusKm = '5', category } = req.query;

    if (!latitude || !longitude) {
      res.status(400).json({ success: false, message: 'Latitude and longitude are required.' });
      return;
    }

    const lat = parseFloat(latitude as string);
    const lon = parseFloat(longitude as string);
    const radiusMeters = parseFloat(radiusKm as string) * 1000;

    const nearby: any[] = [];
    for (const c of db.complaints.values()) {
      if (category && c.category !== category) continue;

      const dist = calculateDistanceMeters(lat, lon, c.latitude, c.longitude);
      if (dist <= radiusMeters) {
        nearby.push({
          ...buildComplaintResponse(c),
          distanceMeters: dist,
        });
      }
    }

    nearby.sort((a, b) => a.distanceMeters - b.distanceMeters);

    res.status(200).json({
      success: true,
      data: nearby,
      meta: {
        center: { latitude: lat, longitude: lon },
        radiusMeters,
        count: nearby.length,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const assignComplaint = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { staffId, departmentId, notes } = req.body;
    const adminId = req.user!.id;

    const complaint = db.complaints.get(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    if (departmentId) {
      complaint.departmentId = departmentId;
    }

    if (staffId) {
      const staffUser = db.users.get(staffId);
      if (!staffUser || staffUser.role !== 'STAFF') {
        res.status(400).json({ success: false, message: 'Invalid staff user ID.' });
        return;
      }

      const asgId = `asg-${uuidv4().slice(0, 8)}`;
      db.complaintAssignments.set(asgId, {
        id: asgId,
        complaintId: complaint.id,
        staffId,
        assignedById: adminId,
        notes,
        isActive: true,
        assignedAt: new Date().toISOString(),
      });

      // Update complaint status to ASSIGNED if not already in progress or resolved
      if (
        complaint.status === 'SUBMITTED' ||
        complaint.status === 'VERIFIED' ||
        complaint.status === 'PENDING_REVIEW' ||
        complaint.status === 'REOPENED'
      ) {
        const prevStatus = complaint.status;
        complaint.status = 'ASSIGNED';
        const historyId = `csh-${uuidv4().slice(0, 8)}`;
        db.complaintStatusHistories.set(historyId, {
          id: historyId,
          complaintId: complaint.id,
          fromStatus: prevStatus,
          toStatus: 'ASSIGNED',
          changedById: adminId,
          notes: `नियंत्रण कक्ष द्वारा अधिकारी को असाइन: ${staffUser.fullName}। ${notes || ''}`,
          createdAt: new Date().toISOString(),
        });
      }

      // Notify staff
      const notifId = `notif-${uuidv4().slice(0, 8)}`;
      db.notifications.set(notifId, {
        id: notifId,
        userId: staffId,
        title: `Assigned: ${complaint.ticketNumber}`,
        message: `You have been assigned complaint: ${complaint.title}`,
        type: 'ASSIGNMENT',
        complaintId: complaint.id,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }

    complaint.updatedAt = new Date().toISOString();
    db.complaints.set(complaint.id, complaint);
    await db.saveChanges();

    res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully.',
      data: buildComplaintResponse(complaint),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const mergeComplaints = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { targetComplaintId, notes } = req.body;
    const userId = req.user!.id;

    const sourceComplaint = db.complaints.get(id);
    const targetComplaint = db.complaints.get(targetComplaintId);

    if (!sourceComplaint || !targetComplaint) {
      res.status(404).json({ success: false, message: 'Source or target complaint not found.' });
      return;
    }

    // Merge upvotes into target
    targetComplaint.upvotesCount += (sourceComplaint.upvotesCount + 1);
    targetComplaint.updatedAt = new Date().toISOString();
    db.complaints.set(targetComplaint.id, targetComplaint);

    // Re-link images to target
    for (const [imgId, img] of db.complaintImages.entries()) {
      if (img.complaintId === sourceComplaint.id) {
        img.complaintId = targetComplaint.id;
        db.complaintImages.set(imgId, img);
      }
    }

    // Close source as merged to remove duplicate
    const prevStatus = sourceComplaint.status;
    sourceComplaint.status = 'CLOSED';
    sourceComplaint.isMerged = true;
    sourceComplaint.mergedIntoComplaintId = targetComplaint.id;
    sourceComplaint.resolutionNotes = `डुप्लीकेट शिकायत होने के कारण मुख्य शिकायत #${targetComplaint.ticketNumber} में समाहित कर दी गई।`;
    sourceComplaint.updatedAt = new Date().toISOString();
    db.complaints.set(sourceComplaint.id, sourceComplaint);

    // Log history
    const historyId = `csh-${uuidv4().slice(0, 8)}`;
    db.complaintStatusHistories.set(historyId, {
      id: historyId,
      complaintId: sourceComplaint.id,
      fromStatus: prevStatus,
      toStatus: 'CLOSED',
      changedById: userId,
      notes: notes || `Merged into master complaint #${targetComplaint.ticketNumber} to remove duplicates and maintain single active ticket.`,
      createdAt: new Date().toISOString(),
    });

    await db.saveChanges();

    res.status(200).json({
      success: true,
      message: `Complaint #${sourceComplaint.ticketNumber} merged into master #${targetComplaint.ticketNumber} successfully. Only one active complaint remains.`,
      data: {
        mergedComplaint: buildComplaintResponse(sourceComplaint),
        targetComplaint: buildComplaintResponse(targetComplaint),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const recordWorkDone = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { actionTaken, notes, evidenceImageUrl, equipmentUsed, materialsUsed } = req.body;
    const staff = req.user!;

    const complaint = db.complaints.get(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    const now = new Date().toISOString();
    complaint.workDoneReport = {
      actionTaken: actionTaken || 'Remediation completed by field staff',
      notes: notes || 'Work verified on site.',
      staffName: staff.fullName,
      staffRole: staff.role,
      evidenceImageUrl,
      completedAt: now,
      equipmentUsed,
      materialsUsed,
    };

    const prevStatus = complaint.status;
    complaint.status = 'RESOLVED';
    complaint.resolvedAt = now;
    complaint.updatedAt = now;
    db.complaints.set(id, complaint);

    if (evidenceImageUrl) {
      const imgId = `img-${uuidv4().slice(0, 8)}`;
      db.complaintImages.set(imgId, {
        id: imgId,
        complaintId: id,
        url: evidenceImageUrl,
        caption: 'Resolution proof photo uploaded by staff',
        isResolution: true,
        createdAt: now,
      });
    }

    const historyId = `csh-${uuidv4().slice(0, 8)}`;
    db.complaintStatusHistories.set(historyId, {
      id: historyId,
      complaintId: id,
      fromStatus: prevStatus,
      toStatus: 'RESOLVED',
      changedById: staff.id,
      notes: `Work Done Report: ${actionTaken}. ${notes}`,
      createdAt: now,
    });

    await db.saveChanges();

    res.json({
      success: true,
      message: 'Work done report recorded and complaint marked as RESOLVED.',
      data: buildComplaintResponse(complaint),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to record work done.' });
  }
};

export const trackComplaint = async (req: Request, res: Response): Promise<void> => {
  try {
    const rawSearch = (req.params.ticketNumber || '').trim();
    if (!rawSearch) {
      res.status(400).json({ success: false, message: 'Ticket number is required.' });
      return;
    }

    const clean = rawSearch.replace(/^#/, '').toLowerCase().trim();
    const altClean = clean.startsWith('cnn-')
      ? clean.replace('cnn-', 'gnn-')
      : clean.startsWith('gnn-')
      ? clean.replace('gnn-', 'cnn-')
      : clean;

    let found: Complaint | undefined;

    // 1. Direct and prefix-flexible match
    for (const c of db.complaints.values()) {
      const cTicket = c.ticketNumber.replace(/^#/, '').toLowerCase().trim();
      const cId = c.id.toLowerCase().trim();

      if (
        cTicket === clean ||
        cTicket === altClean ||
        cId === clean ||
        cTicket.endsWith(clean) ||
        clean.endsWith(cTicket)
      ) {
        found = c;
        break;
      }
    }

    // 2. Fallback substring match if still not found
    if (!found) {
      for (const c of db.complaints.values()) {
        const cTicket = c.ticketNumber.replace(/^#/, '').toLowerCase().trim();
        if (clean.length >= 3 && (cTicket.includes(clean) || c.id.toLowerCase().includes(clean))) {
          found = c;
          break;
        }
      }
    }

    if (!found) {
      res.status(404).json({
        success: false,
        message: `Complaint ticket "${rawSearch}" not found.`,
        messageHindi: `शिकायत संख्या "${rawSearch}" दर्ज नहीं मिली। कृपया टिकट नंबर की जांच करें।`,
      });
      return;
    }

    res.json({
      success: true,
      data: buildComplaintResponse(found),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Tracking failed.' });
  }
};

export const publicCitizenAction = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { action, ticketNumber, reason, feedbackRating, feedbackComments } = req.body;

    let complaint: Complaint | undefined = db.complaints.get(id);
    if (!complaint) {
      for (const c of db.complaints.values()) {
        if (
          c.ticketNumber.toLowerCase() === id.toLowerCase() ||
          (ticketNumber && c.ticketNumber.toLowerCase() === ticketNumber.toLowerCase())
        ) {
          complaint = c;
          break;
        }
      }
    }

    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    if (complaint.status !== 'RESOLVED') {
      res.status(400).json({
        success: false,
        message: 'Only complaints in RESOLVED status can be closed or reopened by the citizen.',
      });
      return;
    }

    const prevStatus = complaint.status;
    const now = new Date().toISOString();

    if (action === 'CLOSE') {
      complaint.status = 'CLOSED';
      complaint.closedAt = now;
      complaint.updatedAt = now;

      const historyId = `csh-${uuidv4().slice(0, 8)}`;
      db.complaintStatusHistories.set(historyId, {
        id: historyId,
        complaintId: complaint.id,
        fromStatus: prevStatus,
        toStatus: 'CLOSED',
        changedById: complaint.citizenId,
        notes: 'नागरिक द्वारा समाधान की पुष्टि कर शिकायत बंद (CLOSED) की गई।',
        createdAt: now,
      });

      if (feedbackRating) {
        const fbId = `fb-${uuidv4().slice(0, 8)}`;
        db.feedbacks.set(fbId, {
          id: fbId,
          complaintId: complaint.id,
          citizenId: complaint.citizenId,
          rating: Number(feedbackRating),
          comments: feedbackComments || 'कार्य से संतुष्ट।',
          createdAt: now,
        });
      }
    } else if (action === 'REOPEN') {
      complaint.status = 'REOPENED';
      complaint.reopenCount += 1;
      complaint.reopenReason = reason || 'नागरिक समाधान से असंतुष्ट; पुनः जांच अपेक्षित।';
      complaint.updatedAt = now;

      const historyId = `csh-${uuidv4().slice(0, 8)}`;
      db.complaintStatusHistories.set(historyId, {
        id: historyId,
        complaintId: complaint.id,
        fromStatus: prevStatus,
        toStatus: 'REOPENED',
        changedById: complaint.citizenId,
        notes: `नागरिक द्वारा टिकट पुनः खोला गया (REOPENED)। कारण: ${reason || 'असंतोषजनक कार्य'}`,
        createdAt: now,
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid action. Must be CLOSE or REOPEN.' });
      return;
    }

    db.complaints.set(complaint.id, complaint);
    await db.saveChanges();

    res.status(200).json({
      success: true,
      message:
        action === 'CLOSE'
          ? 'नागरिक द्वारा शिकायत सफलतापूर्वक बंद (CLOSED) कर दी गई।'
          : 'शिकायत को पुनः निरीक्षण (REOPENED) हेतु खोल दिया गया है।',
      data: buildComplaintResponse(complaint),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
