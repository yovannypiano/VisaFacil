import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../db';

const DEV_FALLBACK_JWT_SECRET = 'visafacil-super-secret-jwt-key-2026-deterministic-mvp';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret.length < 32) {
      throw new Error('JWT_SECRET es obligatoria en producción y debe tener al menos 32 caracteres.');
    }
    return secret;
  }
  return secret || DEV_FALLBACK_JWT_SECRET;
}

export interface AuthUserPayload {
  userId: string;
  email: string;
  accountType: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        fullName: string;
        accountType: string;
        emailVerified: boolean;
      };
    }
  }
}

export function signAuthToken(payload: AuthUserPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

export function verifyAuthToken(token: string): AuthUserPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as AuthUserPayload;
  } catch {
    return null;
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const cookieToken = req.cookies?.visafacil_token;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : cookieToken;

    if (!token) {
      res.status(401).json({ error: 'Sesión no iniciada o expirada. Por favor, inicia sesión.' });
      return;
    }

    const decoded = verifyAuthToken(token);
    if (!decoded) {
      res.status(401).json({ error: 'Token de sesión inválido o expirado.' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        accountType: true,
        emailVerified: true,
      },
    });

    if (!user) {
      res.status(401).json({ error: 'El usuario asociado a la sesión ya no existe.' });
      return;
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(500).json({ error: 'Error interno al verificar la sesión.' });
  }
}
