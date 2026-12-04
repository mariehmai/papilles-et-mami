import { createCookieSessionStorage } from "@remix-run/node";

import type { owner } from "./db";

/** Must match playwright.config.ts webServer env and app/utils/session.server.ts */
const storage = createCookieSessionStorage({
  cookie: {
    name: "_session",
    sameSite: "lax",
    path: "/",
    httpOnly: true,
    secrets: ["e2e-session-secret"],
    secure: false,
    maxAge: 60 * 60 * 24 * 30,
  },
});

export async function sessionCookie(user: typeof owner) {
  const session = await storage.getSession();
  session.set("user", user);
  const header = await storage.commitSession(session);
  return header.split(";")[0];
}
