import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  authed?: boolean;
}

const SESSION_SECRET = process.env.SESSION_SECRET || "dev-secret-change-me-in-production-at-least-32-chars-long";

export const sessionOptions: SessionOptions = {
  password: SESSION_SECRET,
  cookieName: "recipepromax-session",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export function getAppPassword() {
  return process.env.APP_PASSWORD || "changeme";
}
