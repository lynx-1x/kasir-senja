import { cookies } from "next/headers";

const SESSION_COOKIE = "kasirku_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

const encoder = new TextEncoder();

export type Session = {
  username: string;
};

function getSecret(): string {
  return (
    process.env.SESSION_SECRET ??
    "kasirku-demo-secret-change-this-before-production"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64url");
}

function fromBase64Url(value: string): Uint8Array {
  return new Uint8Array(Buffer.from(value, "base64url"));
}

async function sign(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(value),
  );

  return toBase64Url(new Uint8Array(signature));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) {
    mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }

  return mismatch === 0;
}

export function verifyCredentials(
  username: string,
  password: string,
): boolean {
  const expectedUsername = process.env.KASIR_USERNAME ?? "admin";
  const expectedPassword = process.env.KASIR_PASSWORD ?? "admin";

  return (
    safeEqual(username, expectedUsername) &&
    safeEqual(password, expectedPassword)
  );
}

export async function createSession(username: string): Promise<void> {
  const payload = toBase64Url(
    encoder.encode(
      JSON.stringify({
        sub: username,
        exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
      }),
    ),
  );
  const signature = await sign(payload);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, `${payload}.${signature}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;

  if (!raw) return null;

  const parts = raw.split(".");
  if (parts.length !== 2) return null;

  const [payload, signature] = parts;
  if (!payload || !signature) return null;

  const expectedSignature = await sign(payload);
  if (!safeEqual(signature, expectedSignature)) return null;

  try {
    const decoded = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payload)),
    ) as unknown;

    if (!decoded || typeof decoded !== "object") return null;

    const { sub, exp } = decoded as { sub?: unknown; exp?: unknown };
    if (
      typeof sub !== "string" ||
      typeof exp !== "number" ||
      exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return { username: sub };
  } catch {
    return null;
  }
}
