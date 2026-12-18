import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

/** Optional Google Indexing API ping; active only when GOOGLE_INDEXING_* env set. */
@Injectable()
export class GoogleIndexingService {
  private readonly log = new Logger('GoogleIndexing');
  constructor(private jwt: JwtService) {}

  get enabled(): boolean {
    return !!(process.env.GOOGLE_INDEXING_CLIENT_EMAIL && process.env.GOOGLE_INDEXING_PRIVATE_KEY);
  }

  async ping(url: string, type: 'URL_UPDATED' | 'URL_DELETED' = 'URL_UPDATED'): Promise<boolean> {
    if (!this.enabled) return false;
    try {
      const now = Math.floor(Date.now() / 1000);
      const assertion = this.jwt.sign(
        { iss: process.env.GOOGLE_INDEXING_CLIENT_EMAIL, scope: 'https://www.googleapis.com/auth/indexing', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3000 },
        { privateKey: (process.env.GOOGLE_INDEXING_PRIVATE_KEY as string).replace(/\\n/g, '\n'), algorithm: 'RS256', expiresIn: undefined },
      );
      const tok = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
      }).then((r) => r.json() as Promise<{ access_token?: string }>);
      if (!tok.access_token) throw new Error('no access token');
      const res = await fetch('https://indexing.googleapis.com/v3/urlNotifications:publish', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${tok.access_token}` },
        body: JSON.stringify({ url, type }),
      });
      return res.ok;
    } catch (e) {
      this.log.warn(`Indexing ping failed: ${(e as Error).message}`);
      return false;
    }
  }
}
