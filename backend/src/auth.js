import jwt from 'jsonwebtoken';
import { HttpError } from './http.js';

const SECRET = process.env.JWT_SECRET;
if (!SECRET) throw new Error('JWT_SECRET is not set');

export const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role, name: user.name }, SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

/** Requires a valid Bearer token; sets req.user = { id, role, name }. */
export function authenticate(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Authentification requise');
  try {
    const payload = jwt.verify(token, SECRET);
    req.user = { id: payload.sub, role: payload.role, name: payload.name };
  } catch {
    throw new HttpError(401, 'Jeton invalide ou expiré');
  }
  next();
}

export const requireRole = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user?.role)) throw new HttpError(403, 'Accès refusé');
  next();
};
