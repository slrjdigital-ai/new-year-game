import crypto from "crypto";

// Basic HTML/script tag stripping for user-supplied strings
export function sanitizeText(input: string, maxLength = 5000): string {
  if (!input) return "";
  return input
    .replace(/[<>]/g, (ch) => (ch === "<" ? "&lt;" : "&gt;"))
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeUrl(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "").trim();
}

export function generateParticipantCode(): string {
  const randomDigits = crypto.randomInt(1000, 9999);
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const c1 = chars[crypto.randomInt(0, chars.length)];
  const c2 = chars[crypto.randomInt(0, chars.length)];
  return `SLRJ-27-${c1}${c2}${randomDigits}`;
}

// In-memory sliding-window rate limiter
interface RateEntry {
  timestamps: number[];
}

const globalForRate = globalThis as unknown as {
  __rateLimitMap?: Map<string, RateEntry>;
};

const rateMap = globalForRate.__rateLimitMap ?? new Map<string, RateEntry>();
if (!globalForRate.__rateLimitMap) {
  globalForRate.__rateLimitMap = rateMap;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = rateMap.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => now - ts < windowMs);

  if (entry.timestamps.length >= limit) {
    const oldest = entry.timestamps[0];
    const retryAfterSeconds = Math.ceil((windowMs - (now - oldest)) / 1000);
    rateMap.set(key, entry);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  entry.timestamps.push(now);
  rateMap.set(key, entry);
  return { allowed: true, remaining: limit - entry.timestamps.length, retryAfterSeconds: 0 };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}
