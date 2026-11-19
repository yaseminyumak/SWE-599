import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { registerHooks } from "node:module";
import test from "node:test";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "test-only-secret";
const revoked = new Map();
let cookie;
let failRevocation = false;

globalThis.authTest = {
  cookies: async () => ({
    get: () => cookie ? { value: cookie } : undefined,
    delete: () => { cookie = undefined; },
  }),
  prisma: {
    revokedSession: {
      findUnique: async ({ where }) => revoked.get(where.tokenHash) ?? null,
      deleteMany: async () => {},
      upsert: async ({ where, create }) => {
        if (failRevocation) throw new Error("Database unavailable");
        revoked.set(where.tokenHash, create);
      },
    },
    $transaction: async (operations) => Promise.all(operations),
  },
};

const mocks = {
  "next/headers": "data:text/javascript,export const cookies = globalThis.authTest.cookies",
  "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.authTest.prisma",
};
registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(mocks[specifier] ?? specifier, context);
  },
});

const { signToken, getAuthUser, clearAuthCookie } = await import("../src/lib/auth.ts");
const user = { sub: "user-1", email: "test@example.com" };

test("logout revokes the active token without revoking another session", async () => {
  const first = signToken(user);
  const second = signToken(user);
  assert.notEqual(first, second);

  cookie = first;
  assert.equal((await getAuthUser()).sub, user.sub);
  await clearAuthCookie();
  assert.equal(cookie, undefined);
  cookie = first;
  assert.equal(await getAuthUser(), null);
  cookie = second;
  assert.equal((await getAuthUser()).sub, user.sub);
});

test("logout revokes existing tokens issued without a session ID", async () => {
  const legacyToken = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "7d" });
  cookie = legacyToken;
  assert.equal((await getAuthUser()).sub, user.sub);
  await clearAuthCookie();
  cookie = legacyToken;
  assert.equal(await getAuthUser(), null);
});

test("a revocation failure does not clear the session cookie", async () => {
  cookie = signToken(user);
  const original = cookie;
  failRevocation = true;
  try {
    await assert.rejects(clearAuthCookie(), /Database unavailable/);
    assert.equal(cookie, original);
  } finally {
    failRevocation = false;
  }
});

test("the auth module rejects a missing JWT secret", () => {
  const moduleUrl = new URL("../src/lib/auth.ts", import.meta.url).href;
  const source = `
    import { registerHooks } from "node:module";
    globalThis.authTest = { cookies: async () => ({}), prisma: {} };
    const mocks = ${JSON.stringify(mocks)};
    registerHooks({ resolve(s, c, next) { return next(mocks[s] ?? s, c); } });
    await import(${JSON.stringify(moduleUrl)});
  `;
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", source], {
    env: { ...process.env, JWT_SECRET: "" },
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /JWT_SECRET must be configured/);
});
