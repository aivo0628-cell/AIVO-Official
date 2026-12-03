# AIVO error log

# AIVO error log

## 2026-12-01 repository audit

- Fixed `scripts/build.js` removing the entire `dist/` tree; it now replaces only
  its own generated `dist/src` and `dist/build.json`, preserving benchmark,
  OpenAPI, and packaging reports.
- Replaced the manual Android APK builder, which omitted Kotlin classes, with
  the Gradle wrapper build and APK signature verification.
- Fixed CI to install Android API 36 before emulator tests and to stage the
  generated APK/AAB artifacts for upload.

All build and test suites passed, and the archive-integrity and Web smoke
checks passed. The unsigned Android release APK was correctly rejected by
`apksigner`; release signing is intentionally not configured. Android
instrumentation could not run locally because no emulator is available. The
first post-push GitHub Actions run (`46722636113`) timed out waiting for the
Android emulator to boot. CI was fixed by enabling KVM group permissions and
setting the Google APIs x86_64 emulator options. The rerun
(`46725101613`, commit `804adb134d1ba9e4e49190d2e464873c550353e6`) passed,
including Android Compose UI tests, Windows publish, and Android artifact
builds.

## 2026-12-02 follow-up

- The first focused reminder-manager test run found that `createTask` silently
  ignored an unsupported recurrence field. Creation inputs now reject unknown
  fields; the focused suite passes 4/4 and the full suite passes 191/191.
- GitHub Actions logs showed deprecated Node 20 action runtimes and
  `setup-java@v4`. The workflow now uses current major releases of checkout,
  setup-node, setup-dotnet, setup-java, and upload-artifact, and runs Node 24.
  Run `46795721556` passed on commit `cd509bb7117c67dd5c1dff63408468dece85ba74`;
  the deprecated-runtime warnings no longer appeared.
- The same run logged a transient ADB connection error before the ADB daemon
  started successfully 9 seconds later; Android UI tests then passed. The
  workflow now starts ADB explicitly before emulator setup to avoid that
  startup race. Run `46797366535` confirms the daemon starts successfully
  before emulator setup and all CI steps pass.
- Removed the hard-coded `development-only-passphrase` from
  `createAivoBaseline`. Nonpersistent instances now use a random ephemeral key;
  file-backed persistence fails explicitly unless the caller supplies a
  passphrase. The regression test passes; the full suite passes 192/192, the
  build passes, and the dependency audit reports 0 vulnerabilities.
- PowerShell blocked the `npm.ps1` shim under the machine's execution policy.
  Validation used `npm.cmd` without changing that policy.
