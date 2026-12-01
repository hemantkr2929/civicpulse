import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.ts';
import type { AuthUserPayload } from '../types/index.ts';

/**
 * Hash password with salt using PBKDF2 (NIST compliant, bcrypt alternative)
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Verify password against stored salt:hash
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, originalHash] = storedHash.split(':');
    if (!salt || !originalHash) return false;
    const testHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
    return crypto.timingSafeEqual(Buffer.from(testHash, 'hex'), Buffer.from(originalHash, 'hex'));
  } catch {
    return false;
  }
}

/**
 * Generate Access Token (JWT)
 */
export function generateAccessToken(payload: AuthUserPayload): string {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '1d' });
}

/**
 * Verify Access Token (JWT)
 */
export function verifyAccessToken(token: string): AuthUserPayload | null {
  try {
    return jwt.verify(token, config.JWT_SECRET) as AuthUserPayload;
  } catch {
    return null;
  }
}

/**
 * Generate cryptographically random Refresh Token
 */
export function generateRefreshTokenString(): string {
  return crypto.randomBytes(40).toString('hex');
}

/**
 * Calculate Haversine distance in meters between two lat/lon pairs
 */
export function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // meters
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
