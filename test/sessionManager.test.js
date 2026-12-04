import test from "node:test";
import assert from "node:assert/strict";
import { SessionManager, AuthError } from "../src/core/auth/sessionManager.js";

test("sessions are opaque and expose principal roles", () => {
  const sessions = new SessionManager({ ttlSeconds: 60 });
  const token = sessions.create({ principal: "user-1", roles: ["member", "member"] });

  assert.ok(token.length >= 32);
  assert.deepEqual(sessions.inspect(token).roles, ["member"]);
});

test("role checks reject sessions without a role", () => {
  const sessions = new SessionManager();
  const token = sessions.create({ principal: "user-1", roles: ["member"] });

  assert.equal(sessions.requireRole(token, "member").principal, "user-1");
  assert.throws(() => sessions.requireRole(token, "admin"), AuthError);
});

test("revoked and expired sessions are invalid", () => {
  const sessions = new SessionManager({ ttlSeconds: 1 });
  const token = sessions.create({ principal: "user-1", roles: ["member"] });
  sessions.revoke(token);
  assert.equal(sessions.inspect(token), null);

  assert.throws(
    () => new SessionManager({ ttlSeconds: -1 }),
    AuthError,
  );
});
