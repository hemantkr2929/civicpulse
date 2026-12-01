import type { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/inMemoryDb.ts';
import type { Department } from '../types/index.ts';

export const getDepartments = async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = Array.from(db.departments.values());
    res.status(200).json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getDepartmentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const dept = db.departments.get(id);
    if (!dept) {
      res.status(404).json({ success: false, message: 'Department not found.' });
      return;
    }

    // Attach staff members
    const staff = [];
    for (const u of db.users.values()) {
      if (u.departmentId === id) {
        staff.push({
          id: u.id,
          fullName: u.fullName,
          email: u.email,
          phoneNumber: u.phoneNumber,
          role: u.role,
          isActive: u.isActive,
        });
      }
    }

    res.status(200).json({ success: true, data: { ...dept, staff } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { code, name, description, email, phone, headName, slaHours } = req.body;
    if (!code || !name) {
      res.status(400).json({ success: false, message: 'Code and name are required.' });
      return;
    }

    for (const d of db.departments.values()) {
      if (d.code.toUpperCase() === code.toUpperCase()) {
        res.status(409).json({ success: false, message: 'A department with this code already exists.' });
        return;
      }
    }

    const newDept: Department = {
      id: `dept-${uuidv4().slice(0, 8)}`,
      code: code.toUpperCase().trim(),
      name: name.trim(),
      description,
      email,
      phone,
      headName,
      slaHours: slaHours ? parseInt(slaHours, 10) : 48,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.departments.set(newDept.id, newDept);
    res.status(201).json({ success: true, message: 'Department created successfully.', data: newDept });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const dept = db.departments.get(id);
    if (!dept) {
      res.status(404).json({ success: false, message: 'Department not found.' });
      return;
    }

    const { name, description, email, phone, headName, slaHours, isActive } = req.body;
    if (name) dept.name = name;
    if (description !== undefined) dept.description = description;
    if (email) dept.email = email;
    if (phone) dept.phone = phone;
    if (headName) dept.headName = headName;
    if (slaHours) dept.slaHours = parseInt(slaHours, 10);
    if (isActive !== undefined) dept.isActive = isActive;
    dept.updatedAt = new Date().toISOString();

    db.departments.set(dept.id, dept);
    res.status(200).json({ success: true, message: 'Department updated.', data: dept });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
