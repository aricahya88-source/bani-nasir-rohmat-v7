import crypto from 'crypto';

export function generateInviteToken() {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashInviteToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function buildInviteUrl(token: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || '';
  return `${base}/invite/${token}`;
}
