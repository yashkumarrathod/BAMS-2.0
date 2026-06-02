import { Request, Response, NextFunction } from 'express';

const ipRequests = new Map<string, { count: number; resetTime: number }>();

export const rateLimiter = (limit: number, windowMs: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Get IP
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const record = ipRequests.get(ip);

    if (!record) {
      ipRequests.set(ip, { count: 1, resetTime: now + windowMs });
      return next();
    }

    // Check if window expired
    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
      return next();
    }

    // Increment count
    record.count++;
    if (record.count > limit) {
      return res.status(429).json({
        message: 'Too many requests from this IP. Please try again after some time.',
      });
    }

    next();
  };
};
