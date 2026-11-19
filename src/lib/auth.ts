import { createHash, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret?.trim()) throw new Error("JWT_SECRET must be configured");
  return secret;
}
const JWT_SECRET = getJwtSecret();
const COOKIE_NAME = "elce_token";
const TOKEN_TTL = "7d";

export interface JwtPayload {
  sub: string;
  email: string;
}

interface VerifiedJwtPayload extends JwtPayload {
  exp: number;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_TTL, jwtid: randomUUID() });
}

export function verifyToken(token: string): VerifiedJwtPayload | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (typeof payload === "string" ||
        typeof payload.sub !== "string" ||
        typeof payload.email !== "string" ||
        typeof payload.exp !== "number") {
      return null;
    }
    return { sub: payload.sub, email: payload.email, exp: payload.exp };
  } catch {
    return null;
  }
}

export async function setAuthCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAuthCookie(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  const payload = token ? verifyToken(token) : null;
  if (token && payload) {
    const tokenHash = hashToken(token);
    await prisma.$transaction([
      prisma.revokedSession.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
      prisma.revokedSession.upsert({
        where: { tokenHash },
        create: { tokenHash, expiresAt: new Date(payload.exp * 1000) },
        update: {},
      }),
    ]);
  }
  store.delete(COOKIE_NAME);
}

export async function getAuthUser(): Promise<JwtPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const revoked = await prisma.revokedSession.findUnique({
    where: { tokenHash: hashToken(token) },
  });
  return revoked ? null : payload;
}