# AIVO — One AI. Every Task.

Independent AIVO project workspace. The original `aivo0628-cell/AIVO` repository remains preserved as the source and audit reference.

## Imported project state

The official repository now contains a file-level mirror of the source branch `aivo0628-cell-aivo-os-implementation`:

- 352 source paths are present.
- 350 source Git blobs match exactly; README and PHASE_TRACKER.md are intentionally maintained for AIVO-Official.
- The official README is intentionally maintained for this repository.
- All 62 Phase ZIP archives and all 124 extracted Phase specification files are present.
- Core runtime, automated tests, Android, Windows, Web, backend, build scripts, packaging manifests, audits, and evidence files are included.

See [PHASE_TRACKER.md](PHASE_TRACKER.md), [the implementation audit](AIVO_PHASE_1_TO_62_COMPLETE_AUDIT.md), and [the official import audit](docs/OFFICIAL_IMPORT_AUDIT.md).

## Verification

GitHub Actions run [47250852308](https://github.com/aivo0628-cell/AIVO-Official/actions/runs/47250852308) completed successfully on commit `60fc131`, which contained the application source, tests, platform files, and build workflow:

- Node tests: 192 total, 191 passed, 0 failed, 1 skipped.
- Node build and npm security audit passed; 0 vulnerabilities reported.
- Android emulator UI test passed.
- Android debug/release APK and AAB builds succeeded.
- Windows win-x64 publish succeeded.
- The `aivo-dist` artifact (70 files, about 27.9 MB) was uploaded by that run.

Later commits added the Phase specification files without changing application code. The latest main-branch CI run should also be checked before treating the latest commit as fully verified.

## Build artifacts

Open the [successful Actions run](https://github.com/aivo0628-cell/AIVO-Official/actions/runs/47250852308) and download its `aivo-dist` artifact.

## Verification policy

A phase is not marked Completed merely because files exist or a build succeeds. Use the phase tracker and reproducible evidence. Provider credentials, production integrations, signing keys, store publishing, and device-specific behavior require their own verification.
