import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

const SECRET_KEY = new TextEncoder().encode(
  process.env.AUTH_SECRET || "slrj-digital-domination-2027-fallback-dev-secret"
);

export const PLAYER_COOKIE = "slrj_player_session";
export const ADMIN_COOKIE = "slrj_admin_session";

export interface PlayerSessionPayload {
  sub: string;
  playerCode: string;
  email: string;
  displayName: string;
  type: "player";
}

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "JUDGE" | "VIEWER";
  type: "admin";
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createPlayerToken(payload: Omit<PlayerSessionPayload, "type">): Promise<string> {
  return new SignJWT({ ...payload, type: "player" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(SECRET_KEY);
}

export async function createAdminToken(payload: Omit<AdminSessionPayload, "type">): Promise<string> {
  return new SignJWT({ ...payload, type: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("3d")
    .sign(SECRET_KEY);
}

export async function getPlayerSession(): Promise<PlayerSessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(PLAYER_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, SECRET_KEY);
    if (payload.type !== "player" || typeof payload.sub !== "string") return null;
    return payload as unknown as PlayerSessionPayload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, SECRET_KEY);
    if (payload.type !== "admin" || typeof payload.sub !== "string") return null;
    return payload as unknown as AdminSessionPayload;
  } catch {
    return null;
  }
}
