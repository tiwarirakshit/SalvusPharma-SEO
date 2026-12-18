import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { TrackService } from './track.service';
import { detectBot } from './bots';

/** Logs hits from known crawler user agents (fire and forget). */
@Injectable()
export class CrawlerMiddleware implements NestMiddleware {
  constructor(private track: TrackService) {}
  use(req: Request, res: Response, next: NextFunction) {
    const ua = req.headers['user-agent'];
    if (ua && detectBot(ua) && !req.originalUrl.includes('/track/crawler')) {
      res.on('finish', () => void this.track.record(ua, req.originalUrl, res.statusCode));
    }
    next();
  }
}
