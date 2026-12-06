import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'unimerch_dev_secret_change_in_prod';

export const signToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, getJwtSecret(), {
    expiresIn: '7d',
  });

const extractToken = (req) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
};

export const requireAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'User account not found' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (token) {
      const payload = jwt.verify(token, getJwtSecret());
      const user = await User.findById(payload.sub).select('-passwordHash');
      if (user) req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens so public browsing still works
  }
  next();
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};
