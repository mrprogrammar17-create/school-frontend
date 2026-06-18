import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  // If request is made in demo mode, bypassed via custom headers or mock tokens
  const authHeader = req.headers.authorization;
  
  // Support local registered credentials logins
  if (authHeader && authHeader.startsWith('Bearer local_token_')) {
    const localUid = authHeader.replace('Bearer local_token_', '');
    req.user = {
      uid: localUid,
      email: localUid.startsWith('uid_loc_') ? `${localUid.replace('uid_loc_', '')}@edutrack.edu` : 'teacher@edutrack.edu',
      name: 'Faculty Member',
    } as any;
    return next();
  }
  
  // Support Demo Mode bypass
  if (req.headers['x-demo-mode'] === 'true' || authHeader === 'Bearer demo_token') {
    // Inject a fake demo user
    req.user = {
      uid: 'demo_user_id',
      email: 'demo@edutrack.edu',
      name: 'Dr. Sarah Jenkins',
      picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    } as any;
    return next();
  }

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};
