import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/security.ts';
import { db } from '../db/inMemoryDb.ts';
import type { Role, AuthUserPayload } from '../types/index.ts';

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Authentication token required in Authorization header (Bearer <token>).',
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyAccessToken(token);

  if (!payload) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired access token.',
    });
    return;
  }

  const user = db.users.get(payload.id);
  if (!user || !user.isActive) {
    res.status(403).json({
      success: false,
      message: 'User account is suspended or no longer exists.',
    });
    return;
  }

  req.user = payload;
  next();
}

export function optionalAuthenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);
    if (payload) {
      const user = db.users.get(payload.id);
      if (user && user.isActive) {
        req.user = payload;
      }
    }
  }
  next();
}

export function authorize(...roles: Role[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Unauthorized access.',
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user.role}' lacks sufficient privileges. Required: [${roles.join(', ')}].`,
      });
      return;
    }

    next();
  };
}
