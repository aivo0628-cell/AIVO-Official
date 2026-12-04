import test from "node:test";
import assert from "node:assert/strict";
import { PrivacyManager, PrivacyError } from "../src/core/privacy/privacyManager.js";

test("records data with a purpose and classification", () => {
  const privacy = new PrivacyManager();
  const record = privacy.register({
    id: "profile-1",
    classification: "confidential",
    purpose: "personalization",
  });

  assert.equal(record.classification, "confidential");
  assert.deepEqual(record.purposes, ["personalization"]);
  assert.doesNotThrow(() =>
    privacy.requirePurpose({ id: "profile-1", purpose: "personalization" }),
  );
});

test("purpose not explicitly allowed is denied", () => {
  const privacy = new PrivacyManager();
  privacy.register({
    id: "profile-1",
    classification: "confidential",
    purpose: "personalization",
  });

  assert.throws(
    () => privacy.requirePurpose({ id: "profile-1", purpose: "advertising" }),
    PrivacyError,
  );
});

test("consent can be granted and revoked", () => {
  const privacy = new PrivacyManager();
  privacy.grantConsent({
    principal: "user-1",
    purpose: "voice-transcription",
    reason: "User explicitly enabled transcription",
  });
  assert.doesNotThrow(() =>
    privacy.requireConsent({ principal: "user-1", purpose: "voice-transcription" }),
  );

  privacy.revokeConsent({
    principal: "user-1",
    purpose: "voice-transcription",
    reason: "User disabled transcription",
  });
  assert.throws(
    () => privacy.requireConsent({ principal: "user-1", purpose: "voice-transcription" }),
    PrivacyError,
  );
});

test("deleted and expired records are not accessible", () => {
  const privacy = new PrivacyManager();
  privacy.register({
    id: "message-1",
    classification: "restricted",
    purpose: "conversation",
    expiresAt: "2000-01-01T00:00:00.000Z",
  });

  assert.throws(
    () => privacy.requirePurpose({ id: "message-1", purpose: "conversation" }),
    PrivacyError,
  );

  privacy.register({
    id: "message-2",
    classification: "restricted",
    purpose: "conversation",
  });
  privacy.delete({ id: "message-2", reason: "Right to erasure" });
  assert.throws(
    () => privacy.requirePurpose({ id: "message-2", purpose: "conversation" }),
    PrivacyError,
  );
});

test("purgeExpired deletes only expired active records", () => {
  const privacy = new PrivacyManager();
  privacy.register({
    id: "expired",
    classification: "internal",
    purpose: "temporary-cache",
    expiresAt: "2000-01-01T00:00:00.000Z",
  });
  privacy.register({
    id: "active",
    classification: "internal",
    purpose: "temporary-cache",
  });

  const purged = privacy.purgeExpired(new Date("2026-01-01T00:00:00.000Z"));
  assert.equal(purged, 1);
  assert.equal(privacy.status("expired").deleted, true);
  assert.equal(privacy.status("active").deleted, false);
});
