//const rateLimit = require('express-rate-limit');

const cache = new Map();

export function rateLimiter(options = {}) {
  const {
    windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max = parseInt(process.env.RATE_LIMIT_MAX) || 100,
  } = options;

  return async (req, res, next) => {
    const identifier =
      req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const key = `${identifier}:${Date.now()}`;

    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean up old entries
    for (const [k, v] of cache.entries()) {
      if (v.timestamp < windowStart) {
        cache.delete(k);
      }
    }

    // Get user's request history
    const userRequests = Array.from(cache.entries()).filter(
      ([k, v]) => k.startsWith(identifier) && v.timestamp > windowStart
    ).length;

    if (userRequests >= max) {
      return res.status(429).json({
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: Math.ceil(windowMs / 1000),
      });
    }

    cache.set(key, { timestamp: now });

    if (next) return next();
    return true;
  };
}

// Specific rate limiters
export const apiLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
});

export const authLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 login attempts per 15 minutes
});

export const strictLimiter = rateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
});
