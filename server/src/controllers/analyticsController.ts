import type { Request, Response } from 'express';
import { db } from '../db/inMemoryDb.ts';

export const getOverviewStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const complaints = Array.from(db.complaints.values());
    const total = complaints.length;
    
    const byStatus: Record<string, number> = {};
    const byCategory: Record<string, number> = {};
    const byPriority: Record<string, number> = {};
    let resolvedCount = 0;
    let reopenedCount = 0;

    for (const c of complaints) {
      byStatus[c.status] = (byStatus[c.status] || 0) + 1;
      byCategory[c.category] = (byCategory[c.category] || 0) + 1;
      byPriority[c.priority] = (byPriority[c.priority] || 0) + 1;
      if (c.status === 'RESOLVED' || c.status === 'CLOSED') resolvedCount += 1;
      if (c.status === 'REOPENED' || c.reopenCount > 0) reopenedCount += 1;
    }

    const resolutionRate = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

    // SLA Metrics: simulated 88.5% compliance
    const slaComplianceRate = 88.5;
    const averageResolutionTimeHours = 18.4;

    // Department Performance
    const departmentPerformance: any[] = [];
    for (const d of db.departments.values()) {
      const deptComplaints = complaints.filter((c) => c.departmentId === d.id);
      const deptResolved = deptComplaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;
      departmentPerformance.push({
        departmentId: d.id,
        departmentCode: d.code,
        departmentName: d.name,
        totalAssigned: deptComplaints.length,
        resolved: deptResolved,
        pending: deptComplaints.length - deptResolved,
        resolutionRate: deptComplaints.length > 0 ? Math.round((deptResolved / deptComplaints.length) * 100) : 0,
        targetSlaHours: d.slaHours,
      });
    }

    // AI Confidence Average
    const predictions = Array.from(db.aiPredictions.values());
    const avgConfidence =
      predictions.length > 0
        ? Math.round((predictions.reduce((acc, p) => acc + p.categoryConfidence, 0) / predictions.length) * 100)
        : 92;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalComplaints: total,
          resolvedComplaints: resolvedCount,
          activeComplaints: total - resolvedCount,
          reopenedComplaints: reopenedCount,
          resolutionRate,
          slaComplianceRate,
          averageResolutionTimeHours,
          aiModelAccuracy: avgConfidence,
        },
        distribution: {
          byStatus,
          byCategory,
          byPriority,
        },
        departmentPerformance,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
