import type { Request, Response } from 'express';
import { db } from '../db/inMemoryDb.ts';
import type { Role } from '../types/index.ts';

export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role, departmentId, search } = req.query;
    let list = Array.from(db.users.values()).map((u) => {
      const { passwordHash, ...safeUser } = u;
      const dept = u.departmentId ? db.departments.get(u.departmentId) : undefined;
      return { ...safeUser, department: dept };
    });

    if (role) {
      list = list.filter((u) => u.role === role);
    }
    if (departmentId) {
      list = list.filter((u) => u.departmentId === departmentId);
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      list = list.filter((u) => u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }

    res.status(200).json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { role, departmentId, isActive } = req.body;

    const user = db.users.get(id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    if (role) user.role = role as Role;
    if (departmentId !== undefined) user.departmentId = departmentId || undefined;
    if (isActive !== undefined) user.isActive = isActive;
    user.updatedAt = new Date().toISOString();

    db.users.set(user.id, user);

    const { passwordHash, ...safeUser } = user;
    res.status(200).json({ success: true, message: 'User updated successfully.', data: safeUser });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
