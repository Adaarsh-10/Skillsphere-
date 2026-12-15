import type { NextFunction, Request, Response } from 'express';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getDbClient, supabaseAnon } from '../config/supabase.js';

export interface AuthUser {
  id: string;
  email: string;
  isAdmin: boolean;
  token: string;
  db: SupabaseClient;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export class AppError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status = 400, code = 'BAD_REQUEST', details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('Missing authorization token', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7).trim();
    const { data, error } = await supabaseAnon.auth.getUser(token);
    if (error || !data.user) {
      throw new AppError('Invalid or expired session token', 401, 'UNAUTHORIZED');
    }

    const db = getDbClient(token);
    const { data: profile } = await db
      .from('profiles')
      .select('account_status')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profile?.account_status === 'suspended') {
      throw new AppError('Your account has been suspended by an administrator', 403, 'ACCOUNT_SUSPENDED');
    }

    const isAdmin = data.user.app_metadata?.role === 'admin';
    req.user = {
      id: data.user.id,
      email: data.user.email ?? '',
      isAdmin,
      token,
      db
    };

    next();
  } catch (err) {
    next(err);
  }
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next();
  }
  return authenticate(req, _res, next);
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user?.isAdmin) {
    return next(new AppError('Administrator access required', 403, 'FORBIDDEN'));
  }
  next();
}
