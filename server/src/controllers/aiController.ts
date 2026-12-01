import type { Request, Response } from 'express';
import { db } from '../db/inMemoryDb.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import type { ComplaintCategory, ComplaintPriority } from '../types/index.ts';
import { calculateDistanceMeters } from '../utils/security.ts';

export const getPredictions = async (req: Request, res: Response): Promise<void> => {
  try {
    const predictions = Array.from(db.aiPredictions.values()).map((p) => {
      const complaint = db.complaints.get(p.complaintId);
      return {
        ...p,
        complaint: complaint
          ? {
              id: complaint.id,
              ticketNumber: complaint.ticketNumber,
              title: complaint.title,
              category: complaint.category,
              priority: complaint.priority,
            }
          : undefined,
      };
    });

    res.status(200).json({ success: true, data: predictions });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const overridePrediction = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { correctedCategory, correctedPriority, overrideReason } = req.body;
    const adminId = req.user!.id;

    const prediction = db.aiPredictions.get(id);
    if (!prediction) {
      res.status(404).json({ success: false, message: 'AI Prediction record not found.' });
      return;
    }

    prediction.isOverridden = true;
    prediction.overriddenById = adminId;
    prediction.overrideReason = overrideReason || 'Manual correction applied by Administrator.';

    // Update parent complaint if exists
    const complaint = db.complaints.get(prediction.complaintId);
    if (complaint) {
      if (correctedCategory) complaint.category = correctedCategory as ComplaintCategory;
      if (correctedPriority) complaint.priority = correctedPriority as ComplaintPriority;
      complaint.updatedAt = new Date().toISOString();
      db.complaints.set(complaint.id, complaint);
    }

    db.aiPredictions.set(prediction.id, prediction);

    res.status(200).json({
      success: true,
      message: 'AI prediction corrected and parent complaint synchronized.',
      data: prediction,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getHotspots = async (req: Request, res: Response): Promise<void> => {
  try {
    const complaints = Array.from(db.complaints.values());
    const epsMeters = 800; // 800m cluster radius
    const clusters: any[] = [];
    const visited = new Set<string>();

    for (let i = 0; i < complaints.length; i++) {
      const current = complaints[i];
      if (visited.has(current.id)) continue;

      const group: typeof complaints = [current];
      visited.add(current.id);

      for (let j = i + 1; j < complaints.length; j++) {
        const other = complaints[j];
        if (visited.has(other.id)) continue;

        const dist = calculateDistanceMeters(current.latitude, current.longitude, other.latitude, other.longitude);
        if (dist <= epsMeters) {
          group.push(other);
          visited.add(other.id);
        }
      }

      if (group.length >= 1) {
        const centerLat = group.reduce((acc, c) => acc + c.latitude, 0) / group.length;
        const centerLon = group.reduce((acc, c) => acc + c.longitude, 0) / group.length;

        // Dominant category
        const counts: Record<string, number> = {};
        for (const c of group) {
          counts[c.category] = (counts[c.category] || 0) + 1;
        }
        const dominantCategory = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

        clusters.push({
          clusterId: `cluster-${clusters.length + 1}`,
          centerLatitude: centerLat,
          centerLongitude: centerLon,
          complaintsCount: group.length,
          dominantCategory,
          complaintIds: group.map((c) => c.id),
          urgency: group.length >= 2 ? 'HIGH' : 'MEDIUM',
          recommendation: `Civic hotspot detected around (${centerLat.toFixed(4)}, ${centerLon.toFixed(4)}). Dominant defect: ${dominantCategory}. Priority team deployment advised.`,
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        totalClusters: clusters.length,
        clusters,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
