import test from "node:test";
import assert from "node:assert/strict";
import { ProfileManager, ProfileError } from "../src/core/profile/profileManager.js";

test("profile manager creates and retrieves a profile", () => {
  const profiles = new ProfileManager();
  profiles.create({ id: "user-1", displayName: "AIVO User", preferences: { theme: "dark" } });

  assert.equal(profiles.get("user-1").displayName, "AIVO User");
  assert.equal(profiles.get("user-1").preferences.theme, "dark");
});

test("profile manager merges preference updates", () => {
  const profiles = new ProfileManager();
  profiles.create({ id: "user-1", displayName: "AIVO User", preferences: { theme: "dark" } });
  const updated = profiles.update({ id: "user-1", preferences: { language: "en" } });

  assert.equal(updated.preferences.theme, "dark");
  assert.equal(updated.preferences.language, "en");
  assert.ok(updated.updatedAt);
});

test("profile manager rejects duplicate and missing profiles", () => {
  const profiles = new ProfileManager();
  profiles.create({ id: "user-1", displayName: "AIVO User" });
  assert.throws(
    () => profiles.create({ id: "user-1", displayName: "Duplicate" }),
    ProfileError,
  );
  assert.throws(() => profiles.update({ id: "missing", displayName: "Nobody" }), ProfileError);
});
