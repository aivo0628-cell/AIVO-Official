import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("platform packaging manifests exist and name exact targets", async () => {
  const android = JSON.parse(await readFile("packaging/platforms/android.json", "utf8"));
  const windows = JSON.parse(await readFile("packaging/platforms/windows.json", "utf8"));
  const linux = JSON.parse(await readFile("packaging/platforms/linux.json", "utf8"));
  const ios = JSON.parse(await readFile("packaging/platforms/ios.json", "utf8"));

  assert.deepEqual(android.target, ["apk", "aab"]);
  assert.deepEqual(windows.target, ["exe", "msix"]);
  assert.deepEqual(linux.target, ["appimage", "deb"]);
  assert.deepEqual(ios.target, ["ipa"]);
});

test("packaging manifests never contain credential fields", async () => {
  const platforms = ["android", "windows", "linux", "ios"];
  for (const platform of platforms) {
    const text = await readFile(`packaging/platforms/${platform}.json`, "utf8");
    const manifest = JSON.parse(text);
    for (const key of Object.keys(manifest)) {
      assert.doesNotMatch(key, /(password|private[_ -]?key|p12|certificate[_ -]?pfx)/i);
    }
    assert.doesNotMatch(text, /(-----BEGIN (RSA |EC )?PRIVATE KEY-----|[A-Za-z0-9+/]{40,}={0,2})/);
  }
});

test("Android Gradle project has pinned SDK, build variants, and wrapper config", async () => {
  const settings = await readFile("platforms/android/settings.gradle.kts", "utf8");
  const root = await readFile("platforms/android/build.gradle.kts", "utf8");
  const app = await readFile("platforms/android/app/build.gradle.kts", "utf8");
  const properties = await readFile("platforms/android/gradle/wrapper/gradle-wrapper.properties", "utf8");

  assert.match(settings, /include\(":app"\)/);
  assert.match(root, /8\.13\.0/);
  assert.match(app, /compileSdk = 36/);
  assert.match(app, /buildTypes/);
  assert.match(properties, /gradle-8\.14\.8-bin\.zip/);
});
