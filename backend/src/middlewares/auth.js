import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { findRecord } from '../utils/repository.js';

export async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, env.jwtAccessSecret);
    const user = await findRecord('users', payload.sub);
    if (!user || user.deletedAt || user.active === false) {
      return res.status(401).json({ success: false, message: 'User session is invalid' });
    }

    req.user = user;
    req.schoolId = user.schoolId || null;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}
