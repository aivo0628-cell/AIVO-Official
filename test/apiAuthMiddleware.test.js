import test from "node:test";
import assert from "node:assert/strict";
import { SessionManager } from "../src/core/auth/sessionManager.js";
import {
  ApiAuthMiddleware,
  ApiAuthError,
} from "../src/core/backend/apiAuthMiddleware.js";

test("API auth rejects missing bearer credentials", () => {
  const middleware = new ApiAuthMiddleware({ sessionManager: new SessionManager() });
  assert.throws(() => middleware.authenticate({ headers: {} }), ApiAuthError);
});

test("API auth validates session bearer tokens", () => {
  const sessions = new SessionManager();
  const token = sessions.create({ principal: "user-1", roles: ["member"] });
  const middleware = new ApiAuthMiddleware({ sessionManager: sessions });
  const session = middleware.authenticate({
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(session.principal, "user-1");
});

test("API auth enforces required roles", () => {
  const sessions = new SessionManager();
  const token = sessions.create({ principal: "user-1", roles: ["member"] });
  const middleware = new ApiAuthMiddleware({ sessionManager: sessions });
  assert.throws(
    () =>
      middleware.authenticate(
        { headers: { authorization: `Bearer ${token}` } },
        "admin",
      ),
    /Forbidden/,
  );
});
