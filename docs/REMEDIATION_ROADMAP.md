# AIVO remediation roadmap

## Current uploaded-phase progress

- Phase 08 core: implemented `ReminderManager` for encrypted-state-backed
  reminders and tasks, daily/weekly recurrence, edits, due queries, completion,
  and time-zone-aware daily summaries; 4 focused tests pass.
- Phase 08 remaining: Android alarm/notification permission UX, native
  notification scheduling, and productivity UI are not implemented or claimed.
- Next: integrate the reminder core with a permission-aware Android notification
  adapter, then verify on an Android device/emulator before changing its status.
- The uploaded specifications and their acceptance statuses are authoritative
  in `phase-specifications/` and `PHASE_TRACKER.md`; this roadmap also contains
  historical workstream labels.

## 1. Foundation and verification

1. Extend CI to run tests, build, packaging checks, and artifact creation.
2. Add a persistent data boundary and migration strategy.
3. Replace in-memory-only auth, sessions, memory, plans, workflows, and health
   state with a durable store.
4. Integrate OS secret storage and eliminate development-only vault passphrases.
5. Complete default-deny OS/container sandbox enforcement.

### Foundation status

- CI/build verification: COMPLETE.
- Baseline vault key handling: no hard-coded development passphrase; ephemeral
  random key for nonpersistent instances and an explicit passphrase required
  for file-backed persistence. OS-backed key retrieval and lifecycle remain
  PENDING.
- Persistent encrypted vault file storage: COMPLETE at the core level.
  - AES-256-GCM records
  - cross-instance reload
  - atomic file replacement
  - deletion persistence
  - wrong-passphrase and tamper failure
- Namespaced encrypted durable state store: COMPLETE at the core level.
- Real application-state restart integration: COMPLETE at the profile/memory
  runtime level.
- State migration, corruption rejection, and synchronous concurrent-update
  protection: COMPLETE.
- Secret-store provider boundary and environment provider: COMPLETE.
- Native OS backends (DPAPI/Keychain/libsecret) remain PENDING.
- Windows Credential Manager provider: PARTIAL; real read probe and write/delete
  abstractions implemented, macOS/Linux native providers remain PENDING.
- macOS Keychain provider: PARTIAL; command adapter and tests implemented,
  real macOS toolchain verification unavailable.
- Linux Secret Service provider: PARTIAL; secret-tool adapter and tests
  implemented, real secret-tool/D-Bus verification unavailable.
- OS secret-store integration, durable application state, and container sandbox:
  PENDING.

## 2. Runtime, backend, and APIs

1. Add a real HTTP server from the existing router.
2. Add OpenAPI/API schemas and authenticated middleware.
3. Implement WebSocket/SSE realtime communication.
4. Add persistent logging and OpenTelemetry export.
5. Add backup, restore, health, and recovery operations.
6. Add real repository/issue/provider integration.

### Backup and recovery status

- Encrypted application-state backups: COMPLETE at the core level.
- Encrypted local file backup provider: IN PROGRESS.
- Encrypted local file backup provider: COMPLETE at the core level.
- Remote object storage and hosted disaster-recovery infrastructure: PENDING.
- Remote HTTP backup provider: IN PROGRESS.
- Remote HTTP backup provider: PARTIAL; encrypted HTTP integration and tests
  implemented; live provider credentials and endpoint remain external blockers.

### OpenTelemetry status

- OTLP JSON encoding and HTTP export: COMPLETE.
- Timeout and HTTP failure handling: COMPLETE.
- Local HTTP collector delivery and retry behavior: COMPLETE.
- Collector endpoint, credentials, and production deployment:
  EXTERNAL BLOCKER; no production endpoint is configured or claimed.

### Realtime status

- SSE hub core: COMPLETE.
- WebSocket transport and production infrastructure: PENDING.

### Runtime status

- HTTP router: implemented.
- HTTP server: COMPLETE at the core level.
- Bearer session authentication middleware: COMPLETE.
- OpenAPI 3.1 document generator: IN PROGRESS.
- OpenAPI 3.1 document generator: COMPLETE.

## 3. Native applications

1. Create the cross-platform application shell and shared UI contract.
2. Build the web application.
3. Build the Windows desktop application and MSIX packaging.
4. Build the Android application and release/AAB pipeline.
5. Build the Linux AppImage/DEB application.
6. Build the iOS application and IPA pipeline.

### Responsive web status

- Static responsive web shell: COMPLETE.
- Microphone activation: explicit browser permission required.
- HTTP index/CSS/JS smoke: verified.
- Web framework, backend deployment, and hosting remain separate tasks.

### Android packaging status

- Gradle 8.14.8 and AGP 8.13.0 project: COMPLETE.
- Debug APK: built and v2-signature verified.
- Debug AAB: built and structure validated.
- Release APK: built unsigned.
- Release AAB: built unsigned.
- No Android device/emulator attached: installation and launch testing blocked.
- Production release signing: external keystore/Play signing blocked.

### Windows desktop status

- .NET win-x64 executable: COMPLETE for framework-dependent packaging.
- MSIX, production signing, installer, and store release: BLOCKED by missing
  MSIX tooling/certificate/store infrastructure.

## 4. Intelligence, agents, and tools

1. Add a real on-device model runtime.
2. Integrate approved cloud providers with secure credentials.
3. Add process/container isolation for agents.
4. Implement real approved system tools and terminal UX.
5. Persist agent jobs, workflows, room state, and crash recovery.

## 5. Media studios

1. Integrate FFmpeg or an approved cross-platform media SDK.
2. Implement video decode, preview, timeline UI, and export.
3. Integrate one or more verified AI video providers.
4. Integrate an approved imaging library.
5. Implement photo editing UI, preview, encoding, and export.
6. Integrate a verified AI image provider.

## 6. Security, compliance, and quality

1. Complete OS-level microphone activation and permission UX.
2. Add dependency and vulnerability scanning.
3. Add native threat-model tests and penetration checks.
4. Add formal compliance controls and jurisdiction-specific policy.
5. Add benchmark/load test infrastructure.
6. Add Playwright, native UI, API, and media E2E suites.
7. Complete accessibility testing with real devices and assistive technology.

### Security quality status

- Dependency audit script: COMPLETE.
- Current audit: 0 vulnerabilities.
- Benchmark/load coverage: COMPLETE for local index and HTTP smoke workloads.

## 7. Release operations

1. Add dedicated CI jobs for test/build/artifacts.
2. Add Android debug/release and AAB build jobs.
3. Add Windows EXE/MSIX and Linux AppImage/DEB build jobs.
4. Add iOS/macOS build jobs.
5. Add secure signing and secret-managed release jobs.
6. Add updater endpoints, store submission, and hosting.

## External-only blockers

- Cloud/video/image provider credentials and paid quotas
- Cross-device sync accounts and backend
- Native notification and voice SDK permissions
- Apple macOS/Xcode, signing certificate, provisioning profile, and account
- Windows signing certificate
- Android release keystore and Play account
- Linux hosting/repository signing as applicable
- Production hosting and store accounts

## First implementation

The first safe remediation is CI/build verification:

- Keep `npm ci`, `npm test`, and `npm run build` together.
- Upload build output as a CI artifact.
- Fail CI before unverified source reaches the branch.

Status: COMPLETE.

- Local: 135 tests passed, build succeeded, entry-point smoke succeeded.
- GitHub Actions: run `46302442311` passed for commit `0c4f56a`.
- CI now verifies tests, build, start smoke, and `dist/` artifact upload.
