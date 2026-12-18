export const env = {
  get siteUrl(): string {
    return (process.env.SITE_URL || 'https://salvuspharma.com').replace(/\/+$/, '');
  },
  get jwtSecret(): string {
    return process.env.JWT_SECRET || 'dev-jwt-secret-change-me-0123456789';
  },
  get jwtRefreshSecret(): string {
    return process.env.JWT_REFRESH_SECRET || 'dev-jwt-refresh-secret-change-me-0123456789';
  },
  get encryptionKey(): string {
    return process.env.ENCRYPTION_KEY || 'dev-encryption-key-change-me-0123456789abcdef';
  },
  get redisUrl(): string {
    return process.env.REDIS_URL || 'redis://localhost:6379';
  },
  get webhookUrl(): string | undefined {
    return process.env.WEBHOOK_URL || undefined;
  },
};
