import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/uploads") {
      return nextResolve(new URL("../src/lib/uploads.ts", import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { registerSchema } = await import("../src/lib/validators.ts");
const valid = { username: "Kullanici", email: "test@example.com", password: "password" };

test("registration requires a username even when a name is supplied", () => {
  for (const username of [undefined, "", "   "]) {
    const result = registerSchema.safeParse({ ...valid, username, name: "Test User" });
    assert.equal(result.success, false);
    assert.ok(result.error.flatten().fieldErrors.username);
  }
});

test("registration requires an email and password", () => {
  for (const field of ["email", "password"]) {
    const result = registerSchema.safeParse({ ...valid, [field]: undefined });
    assert.equal(result.success, false);
    assert.ok(result.error.flatten().fieldErrors[field]);
  }
});

test("registration normalizes usernames and preserves supported name fields", () => {
  const result = registerSchema.parse({
    ...valid,
    username: "  YASEMIN  ",
    firstName: "Test",
    lastName: "User",
  });
  assert.equal(result.username, "yasemın");
  assert.equal(result.name, "Test User");
});
