# AIVO test report

## Phase 1

- Node test runner
- 4 tests passed
- 0 failed

## Phase 2

- Security capability and audit tests
- 5 tests passed
- 0 failed
- Combined Phase 1 + Phase 2 suite: 9 tests passed

## Phase 3

- Privacy manager, consent, retention, and deletion tests
- 5 tests passed
- 0 failed
- Combined Phase 1 through Phase 3 suite: 14 tests passed

## Phase 4

- Safe settings and secret-redaction tests
- 5 tests passed
- 0 failed
- Combined Phase 1 through Phase 4 suite: 19 tests passed

## Phase 5

- Platform shell lifecycle tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 5 suite: 22 tests passed

## Phase 6

- Event bus and plugin registry tests
- 4 tests passed
- 0 failed
- Combined Phase 1 through Phase 6 suite: 26 tests passed

## Phase 7

- Intelligence provider runtime tests
- 4 tests passed
- 0 failed
- Combined Phase 1 through Phase 7 suite: 30 tests passed

## Phase 9

- Provider fallback routing tests
- 2 tests passed
- 0 failed
- Combined Phase 1 through Phase 9 suite: 32 tests passed

## Phase 10

- Bounded conversation memory tests
- Run verification after implementation

## Phase 11

- Profile lifecycle and preference tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 11 suite: 39 tests passed

## Phase 12

- Session and role authorization tests
- Run verification after implementation

## Phase 12 verification

- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 12 suite: 42 tests passed

## Phase 13

- Encrypted vault tests
- 4 tests passed
- 0 failed
- Combined Phase 1 through Phase 13 suite: 46 tests passed

## Phase 15

- Knowledge document index and search tests
- 4 tests passed
- 0 failed
- Combined Phase 1 through Phase 15 suite: 50 tests passed

## Phase 16

- Retrieval ranking, snippets, metadata, and validation tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 16 suite: 53 tests passed

## Phase 17

- Agent runtime registration and capability tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 17 suite: 56 tests passed

## Phase 18

- Sandbox allowlist and explicit-deny tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 18 suite: 59 tests passed

## Phase 19

- Dependency-aware task planning tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 19 suite: 62 tests passed

## Phase 20

- Tool registration and capability invocation tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 20 suite: 65 tests passed

## Phase 21

- Agents Room presence and task status tests
- 4 tests passed
- 0 failed
- Combined Phase 1 through Phase 21 suite: 69 tests passed

## Phase 22

- Workflow dependency, parallel, and failure tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 22 suite: 72 tests passed

## Phase 23

- Due-time scheduling and cancellation tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 23 suite: 75 tests passed

## Phase 31

- Accessibility contrast and label validation tests
- 4 tests passed
- 0 failed
- Combined Phase 1 through Phase 31 suite: 79 tests passed

## Phase 32

- Localization catalog, fallback, interpolation, and missing-key tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 32 suite: 82 tests passed

## Phase 33

- Video project and typed asset model tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 33 suite: 85 tests passed

## Phase 34

- Timeline track, clip, overlap, trim, and removal tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 34 suite: 88 tests passed

## Phase 35

- Provider-neutral video generation job tests
- 4 tests passed
- 0 failed
- Combined Phase 1 through Phase 35 suite: 92 tests passed

## Phase 36

- Export format, dimensions, FPS, and bitrate tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 36 suite: 95 tests passed

## Phase 37

- Photo project and image asset model tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 37 suite: 98 tests passed

## Phase 38

- Photo adjustment and undo/redo tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 38 suite: 101 tests passed

## Phase 39

- Provider-neutral image generation tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 39 suite: 104 tests passed

## Phase 40

- Image export format, dimensions, and quality tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 40 suite: 107 tests passed

## Phase 41

- Developer workspace file and task status tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 41 suite: 110 tests passed

## Phase 43

- Reproducible build script
- Build verification: `dist/build.json` and `dist/src` produced
- Tests: 110 passed, 0 failed

## Phase 44

- Allowlisted terminal execution, output, timeout, and validation tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 44 suite: 113 tests passed

## Phase 45

- Repository integration remains blocked pending verified provider operations

## Phase 46

- HTTP route registration and dispatch tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 46 suite: 116 tests passed

## Phase 47

- API payload schema validation tests
- 2 tests passed
- 0 failed
- Combined Phase 1 through Phase 47 suite: 118 tests passed

## Phase 49

- Counters, gauges, and trace span tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 49 suite: 121 tests passed

## Phase 51

- Health check registration and report tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 51 suite: 124 tests passed

## Phase 54

- Platform support matrix tests
- 3 tests passed
- 0 failed
- Combined Phase 1 through Phase 54 suite: 127 tests passed

## Final phases

- Security audit: microphone and capability invariants
- Privacy compliance: request type/status lifecycle
- Performance: 1,000-document bounded retrieval workload
- End-to-end: integrated baseline security, memory, and retrieval
- Accessibility: existing contrast and label tests
- 135 tests passed
- 0 failed
- Build: `node scripts/build.js` completed and produced `dist/build.json`

## Packaging verification

- Android packaging configuration tests: 2 passed
- Android APK build: successful
- APK debug-signature verification: successful
- APK SHA256: `5718D738263A6982C080F4F5AF62BC59A5B0F99707866FA8ADA26AB3DF06D1A7`
- Windows/Linux/iOS native release builds: not generated

## Remediation verification

- CI remediation: test, build, start smoke, and `dist/` artifact upload steps
- Local verification: 135 tests passed, 0 failed
- Build: `dist/build.json` generated

## Backend OpenTelemetry remediation

- 3 OTLP exporter tests passed, 0 failed
- Full suite: 162 passed, 0 failed
- Build: `dist/build.json` generated
- Start smoke: `{"name":"AIVO","version":"0.1.0","microphoneActive":false}`

## Backup recovery remediation

- 2 backup/restore and checksum tests passed, 0 failed
- Full suite: 164 passed, 0 failed
- Build: `dist/build.json` generated
- Start smoke: `{"name":"AIVO","version":"0.1.0","microphoneActive":false}`
- GitHub Actions: run `46306528149` passed

## Encrypted file backup storage remediation

- 3 write/read/list/delete, unsafe-name, and tamper tests passed
- Full suite: 167 passed, 0 failed
- Build: `dist/build.json` generated
- Start smoke: `{"name":"AIVO","version":"0.1.0","microphoneActive":false}`
- GitHub Actions: run `46307206117` passed
- Start smoke: `{"name":"AIVO","version":"0.1.0","microphoneActive":false}`
- GitHub Actions: run `46302442311` passed

## Persistent storage remediation

- Focused encrypted vault tests: 8 passed, 0 failed
- Full suite: 139 passed, 0 failed
- Build: `dist/build.json` generated
- GitHub Actions: run `46303453231` passed

## Durable state store remediation

- Focused state-store tests: 3 passed, 0 failed
- Full suite: 142 passed, 0 failed
- Build: `dist/build.json` generated

## HTTP server remediation

- 4 tests passed, 0 failed
- Full suite: 146 passed, 0 failed
- Build: `dist/build.json` generated
- GitHub Actions: run `46303780821` passed

## API authentication remediation

- 3 tests passed, 0 failed
- Full suite: 149 passed, 0 failed
- Build: `dist/build.json` generated
- GitHub Actions: run `46303939056` passed

## SSE realtime remediation

- 3 tests passed, 0 failed
- Full suite: 152 passed, 0 failed
- Build: `dist/build.json` generated
- GitHub Actions: run `46304115273` passed

## Persistent application-state remediation

- 4 application restart/migration/corruption/concurrency tests passed
- Full suite: 156 passed, 0 failed
- Build: `dist/build.json` generated
- Start smoke: `{"name":"AIVO","version":"0.1.0","microphoneActive":false}`
- GitHub Actions: run `46304716270` passed

## Secret store remediation

- 3 tests passed, 0 failed
- Full suite: 159 passed, 0 failed
- Build: `dist/build.json` generated
- GitHub Actions: run `46304918875` passed

## Windows Credential Manager remediation

- 4 provider tests passed, 0 failed
- Full suite: 171 passed, 0 failed
- Build: `dist/build.json` generated
- Start smoke: `{"name":"AIVO","version":"0.1.0","microphoneActive":false}`

## Live local OTLP verification

- 4 OTLP exporter tests passed, 0 failed
- Includes real delivery to a local ephemeral HTTP collector
- Full suite: 172 passed, 0 failed
- Build: `dist/build.json` generated
- Production collector connection: not configured or verified

## Dependency audit remediation

- `npm run security:audit`: 0 vulnerabilities
- Full suite: 172 passed, 0 failed
- Build: `dist/build.json` generated
- Start smoke: `{"name":"AIVO","version":"0.1.0","microphoneActive":false}`

## Benchmark remediation

- 2 benchmark runner tests passed, 0 failed
- Full suite: 174 passed, 0 failed
- Knowledge index 1,000-item workload: completed
- HTTP health 100-request workload: 100/100 responses
- Artifact: `dist/benchmark.json`
- GitHub Actions: run `46309458524` passed

## Responsive web remediation

- 2 static web server tests passed, 0 failed
- Full suite: 176 passed, 0 failed
- HTTP smoke: `/`, `/styles.css`, `/app.js` returned 200
- Build: `dist/build.json` generated
- GitHub Actions: run `46309758279` passed

## OpenAPI remediation

- 2 tests passed, 0 failed
- Full suite: 178 passed, 0 failed
- Build: `dist/build.json` generated
- OpenAPI export: `dist/openapi.json` generated
- GitHub Actions: run `46310071703` passed
- Runtime integration CI: run `46310254235` passed

## macOS/Linux secret provider remediation

- 3 native provider tests passed
- Full suite: 181 passed, 0 failed
- Build: `dist/build.json` generated
- Start smoke: microphone remains off
- Dependency audit: 0 vulnerabilities

## Android packaging remediation

- Gradle wrapper: 8.14.8
- AGP: 8.13.0
- Debug APK: built and v2-signed
- Debug AAB: built and structure validated
- Release APK: built unsigned
- Release AAB: built unsigned
- Attached device/emulator: unavailable
- Debug APK SHA256: `EBA378E71452E605D636A3097DC949F85A526BA4C3A808EFE7E3D07E524CD075`
- Release APK SHA256: `28A892B2C9FC98C87B1F529027263609FFD21758DCB58E263810D602904D1DE1`
- Debug AAB SHA256: `225EFF2D27705123AD9BA050DE1CF940142F1A2B2D6839B25B0E1005EDA68CA9`
- Release AAB SHA256: `D6586BD1B9695FA23ABA1309F5F6CD9090DF71A3BB995F2EF4DD64969B2D3D23`

## Windows desktop packaging remediation

- 2 project/entry-point tests passed
- Full suite: 186 passed, 0 failed
- win-x64 executable smoke: passed
- Executable SHA256: `EE3F81C4D8C3CA09769E8C3D711D4C804980F66125B3CDF262612577DDA96A9E`
- CI .NET 10 win-x64 publish: verified locally
- GitHub Actions: run `46312565448` passed

## Remote backup provider remediation

- 3 encrypted upload/download/tamper tests passed
- Full suite: 184 passed, 0 failed
- Build: `dist/build.json` generated
- Start smoke: microphone remains off
- Live remote provider: not configured or verified
- GitHub Actions: run `46311434813` passed

## Remote backup provider remediation

- Run verification after implementation

## Secret store remediation

- 3 secret provider and validation tests
- Run verification after implementation

## SSE realtime remediation

- Run verification after implementation

## Phase 54

- Platform support matrix tests
- Run verification after implementation

## Phase 51

- Health check registration and report tests
- Run verification after implementation

## Phase 49

- Metrics, gauges, and trace span tests
- Run verification after implementation

## Current repository audit — 2026-12-01

The results below are for `aivo-rebuild-phase-01-to-62` at baseline
`8550ccf2e0a850113670903be40f667a2b12ce58`; they supersede older test counts
and artifact notes above.

### Repository and specifications

- 350 tracked files; 0 missing, empty, or exact-duplicate files.
- 62 phase ZIPs pass CRC checks; 124 extracted README/config files exactly
  match archive contents, decode as UTF-8, and have valid phase numbers 01–62.
- All 120 tracked JavaScript files pass `node --check`.

### Automated checks

- `npm ci`: passed; lockfile has no external package dependencies.
- `npm test`: 191 passed, 0 failed, including 4 Phase 08 reminder-manager tests.
- `npm run build`: passed; preserves the existing benchmark, OpenAPI, and
  packaging reports in `dist/`.
- `npm run security:audit`: 0 vulnerabilities.
- `npm run benchmark`: 100/100 knowledge-index and 100/100 HTTP health
  operations completed.
- `npm run openapi`: generated `dist/openapi.json`.
- Phase 08 reminder manager: encrypted persistent-store reload, task editing,
  recurring due-time advancement, daily summary counts, and invalid-input
  rejection passed.
- `npm run packaging:check`: passed. Flutter, Electron, Xcode, MSIX, Debian,
  and AppImage toolchains are unavailable; they are not required for the
  currently built Android, Windows, Web, and Node targets.
- `npm start`: passed; baseline reports microphone inactive.
- Web server smoke: `/`, `/styles.css`, and `/app.js` returned HTTP 200.
- `dotnet build` and `npm run windows:publish`: passed; published executable
  reports microphone off.
- Published Windows executable (162,304 bytes) SHA-256:
  `a1fb43e7e3d43d6af1f124b278a15ff7e708f97b712221845405c3a10e1fb79b`.

### Android

- `testDebugUnitTest`, `compileDebugAndroidTestKotlin`, `assembleDebug`,
  `bundleDebug`, `assembleRelease`, and `bundleRelease`: passed.
- `npm run android:apk`: passed; debug APK signature verified with apksigner.
- Debug APK/AAB and release APK/AAB were produced. Release APK is unsigned;
  release AAB is unsigned. No production signing key was used.
- Debug APK (8,701,967 bytes) SHA-256:
  `3d89ed7bbd681f4d48df4f7c88df77c0849d48040ee2bbcd8b8cc34808a8a579`.
- Debug AAB (7,525,103 bytes) SHA-256:
  `6d81da3feec052d2ab099212ba3f613353737fcd06c74e73c8f48012096db0af`.
- Unsigned release APK (6,435,063 bytes) SHA-256:
  `84ca5aa85bcfd5ca73ae0faac3283b117cf82b202f38b2d344422563605a50e9`.
- Unsigned release AAB (6,116,468 bytes) SHA-256:
  `803beb2d139754adbae545ecbc563356dfadd57a1c21d95b014937cdc20be307`.
- `apksigner` correctly rejected the unsigned release APK; this is expected,
  not a build failure.
- Instrumentation UI test was compiled but not run locally: `adb devices` is
  empty and no local emulator is available. The Compose UI instrumentation
  tests subsequently passed in GitHub Actions.

### GitHub Actions

- `.github/workflows/ci.yml` is present on the current branch and now installs
  Android API 36 before emulator tests and stages Android artifacts.
- Run `46725101613` passed on commit
  `804adb134d1ba9e4e49190d2e464873c550353e6`. Node tests, build, security
  audit, benchmark, OpenAPI generation, Android Compose UI tests, Windows
  publish, Android APK/AAB builds, startup smoke, and artifact upload passed.
- The preceding run `46722636113` failed because the emulator timed out during
  boot. The workflow now enables KVM permissions and explicitly configures the
  Google APIs x86_64 emulator; the subsequent run passed.
- Run `46727620957` passed on commit
  `1f4b0845a2701bbb709ca4eff886116b15d80cc9`, including emulator tests,
  Windows publishing, Android artifact staging, and upload.
- Run `46795721556` passed on commit
  `cd509bb7117c67dd5c1dff63408468dece85ba74`: all 191 Node tests, the
  dependency audit, Android Compose UI tests, Windows publish, Android APK/AAB
  builds, startup smoke, and artifact upload succeeded using Node 24 and the
  updated GitHub Actions.
- Run `46797366535` passed on commit
  `487638f1ac2aa83665feb893bbb094ca153b7942`. Explicit ADB startup succeeded
  before emulator setup; all 191 Node tests, Android Compose UI tests, Windows
  publish, Android APK/AAB builds, startup smoke, and artifact upload passed.
- Phase 01 vault-key regression test: file-backed baseline creation without an
  explicit passphrase is rejected before opening or modifying a file.
- Local follow-up verification: 192 Node tests passed, `npm run build` passed,
  and `npm run security:audit` reported 0 vulnerabilities.
