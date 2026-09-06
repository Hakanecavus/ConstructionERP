import { Injectable, NestMiddleware, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

@Injectable()
export class RateLimiterMiddleware implements NestMiddleware {
  private requests = new Map<string, RateLimitRecord>();
  private readonly windowMs = 60 * 1000; // 1 minute
  private readonly maxRequests = 15; // Max 15 auth requests per minute per IP

  use(req: Request, res: Response, next: NextFunction) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown-ip';
    const key = `${ip}:${req.path}`;
    const now = Date.now();

    const record = this.requests.get(key);

    if (!record || now > record.resetTime) {
      this.requests.set(key, {
        count: 1,
        resetTime: now + this.windowMs,
      });
      return next();
    }

    if (record.count >= this.maxRequests) {
      throw new HttpException(
        'Çok fazla istek gönderdiniz. Lütfen 1 dakika sonra tekrar deneyin.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    record.count += 1;
    this.requests.set(key, record);
    next();
  }
}
