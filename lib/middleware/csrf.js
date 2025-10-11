import Tokens from 'csrf';
import { serialize, parse } from 'cookie';

const tokens = new Tokens();
const secret = process.env.CSRF_SECRET || 'default-csrf-secret-change-in-production';

export function generateCsrfToken() {
  return tokens.create(secret);
}

export function verifyCsrfToken(token) {
  return tokens.verify(secret, token);
}

export function csrfProtection(req, res, next) {
  // Skip CSRF for GET, HEAD, OPTIONS
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    if (next) return next();
    return true;
  }

  const token = req.headers['x-csrf-token'] || req.body?._csrf;
  
  if (!token) {
    return res.status(403).json({
      error: 'CSRF token missing',
      message: 'CSRF token is required for this request',
    });
  }

  if (!verifyCsrfToken(token)) {
    return res.status(403).json({
      error: 'Invalid CSRF token',
      message: 'The provided CSRF token is invalid',
    });
  }

  if (next) return next();
  return true;
}

export function setCsrfCookie(res) {
  const token = generateCsrfToken();
  
  const cookie = serialize('csrf-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24, // 24 hours
    path: '/',
  });

  res.setHeader('Set-Cookie', cookie);
  return token;
}

export function getCsrfToken(req) {
  const cookies = parse(req.headers.cookie || '');
  return cookies['csrf-token'];
}

