import type { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/inMemoryDb.ts';
import {
  hashPassword,
  verifyPassword,
  generateAccessToken,
  generateRefreshTokenString
} from '../utils/security.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import type { Role, User } from '../types/index.ts';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, fullName, phoneNumber, role, departmentId } = req.body;

    if (!email || !password || !fullName) {
      res.status(400).json({ success: false, message: 'Email, password, and full name are required.' });
      return;
    }

    // Check duplicate email
    for (const u of db.users.values()) {
      if (u.email.toLowerCase() === email.toLowerCase().trim()) {
        res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        return;
      }
    }

    // Allow user to register as CITIZEN, STAFF, or ADMIN
    let assignedRole: Role = 'CITIZEN';
    if (role === 'STAFF' || role === 'ADMIN' || role === 'SUPER_ADMIN') {
      assignedRole = role;
    }

    let finalDepartmentId: string | undefined = undefined;
    if (departmentId && db.departments.has(departmentId)) {
      finalDepartmentId = departmentId;
    } else if (assignedRole === 'STAFF') {
      // Default to PWD roads if not provided
      finalDepartmentId = 'dept-roads-001';
    }

    const newUser: User = {
      id: `usr-${uuidv4().slice(0, 8)}`,
      email: email.toLowerCase().trim(),
      passwordHash: hashPassword(password),
      fullName: fullName.trim(),
      phoneNumber: phoneNumber || '',
      role: assignedRole,
      departmentId: finalDepartmentId,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.users.set(newUser.id, newUser);
    await db.saveChanges();

    const tokenPayload = {
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      fullName: newUser.fullName,
      departmentId: newUser.departmentId,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshTokenString();

    db.refreshTokens.set(refreshToken, {
      id: uuidv4(),
      token: refreshToken,
      userId: newUser.id,
      isRevoked: false,
      expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({
      success: true,
      message: `${assignedRole === 'STAFF' ? 'विभागीय कर्मचारी' : 'नागरिक'} खाता सफलतापूर्वक बनाया गया।`,
      data: {
        user: {
          id: newUser.id,
          email: newUser.email,
          fullName: newUser.fullName,
          role: newUser.role,
          avatarUrl: newUser.avatarUrl,
          departmentId: newUser.departmentId,
          department: newUser.departmentId ? db.departments.get(newUser.departmentId) : undefined,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Registration failed.' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
      return;
    }

    let foundUser: User | null = null;
    for (const u of db.users.values()) {
      if (u.email.toLowerCase() === email.toLowerCase().trim()) {
        foundUser = u;
        break;
      }
    }

    if (!foundUser || !verifyPassword(password, foundUser.passwordHash)) {
      res.status(401).json({ success: false, message: 'Invalid email or password credentials.' });
      return;
    }

    if (!foundUser.isActive) {
      res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact an administrator.' });
      return;
    }

    const tokenPayload = {
      id: foundUser.id,
      email: foundUser.email,
      role: foundUser.role,
      fullName: foundUser.fullName,
      departmentId: foundUser.departmentId,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshTokenString();

    db.refreshTokens.set(refreshToken, {
      id: uuidv4(),
      token: refreshToken,
      userId: foundUser.id,
      isRevoked: false,
      expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        user: {
          id: foundUser.id,
          email: foundUser.email,
          fullName: foundUser.fullName,
          role: foundUser.role,
          avatarUrl: foundUser.avatarUrl,
          departmentId: foundUser.departmentId,
          department: foundUser.departmentId ? db.departments.get(foundUser.departmentId) : undefined,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Login failed.' });
  }
};

export const refreshTokenHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ success: false, message: 'Refresh token required.' });
      return;
    }

    const storedToken = db.refreshTokens.get(refreshToken);
    if (!storedToken || storedToken.isRevoked || new Date(storedToken.expiresAt) < new Date()) {
      res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
      return;
    }

    const user = db.users.get(storedToken.userId);
    if (!user || !user.isActive) {
      res.status(403).json({ success: false, message: 'User deactivated.' });
      return;
    }

    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      departmentId: user.departmentId,
    });

    res.status(200).json({
      success: true,
      data: { accessToken },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const user = db.users.get(req.user.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User record not found.' });
      return;
    }

    let department = null;
    if (user.departmentId) {
      department = db.departments.get(user.departmentId);
    }

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        role: user.role,
        avatarUrl: user.avatarUrl,
        department,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  if (refreshToken && db.refreshTokens.has(refreshToken)) {
    const tokenRecord = db.refreshTokens.get(refreshToken)!;
    tokenRecord.isRevoked = true;
  }
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
};
