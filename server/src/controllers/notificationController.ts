import type { Response } from 'express';
import { db } from '../db/inMemoryDb.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';

export const getMyNotifications = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const notifs = [];
    for (const n of db.notifications.values()) {
      if (n.userId === userId) {
        notifs.push(n);
      }
    }
    notifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.status(200).json({ success: true, data: notifs });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const markAsRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const notif = db.notifications.get(id);
    if (!notif) {
      res.status(404).json({ success: false, message: 'Notification not found.' });
      return;
    }

    if (notif.userId !== req.user!.id) {
      res.status(403).json({ success: false, message: 'Unauthorized.' });
      return;
    }

    notif.isRead = true;
    db.notifications.set(notif.id, notif);

    res.status(200).json({ success: true, message: 'Notification marked as read.' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const markAllAsRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    for (const n of db.notifications.values()) {
      if (n.userId === userId) {
        n.isRead = true;
        db.notifications.set(n.id, n);
      }
    }
    res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
