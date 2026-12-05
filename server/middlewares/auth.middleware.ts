import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { UserRole } from '../../shared/types.ts';

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

const isUserRole = (role: unknown): role is UserRole =>
  role === 'user' || role === 'admin' || role === 'manager';

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const token = /^Bearer\s+(\S+)$/i.exec(req.get('authorization') ?? '')?.[1];

  if (!token) {
    res.status(401).json({ message: 'Authorization bearer token is required' });
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ message: 'JWT_SECRET is not configured' });
    return;
  }

  try {
    const payload = jwt.verify(token, secret);
    if (
      typeof payload === 'string' ||
      typeof payload.id !== 'string' ||
      !isUserRole(payload.role)
    ) {
      res.status(401).json({ message: 'Invalid authentication token' });
      return;
    }

    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ message: 'Invalid or expired authentication token' });
      return;
    }

    next(error);
  }
};
