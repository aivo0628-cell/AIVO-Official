# AIVO architecture and implementation boundaries

## Repository layout

- `src/core/` - platform-neutral domain, storage, security, AI, task, and
  media-model primitives.
- `src/platform/` - platform-shell lifecycle contract.
- `src/app/` - Node core composition root; `src/index.js` is a smoke-test entry,
  not the full user-facing application.
- `platforms/android/` - Gradle Android application; Kotlin/Jetpack Compose
  shell and Java 17 toolchain.
- `platforms/windows/` - .NET Windows console entry point; not yet a desktop
  assistant UI.
- `web/` - static Web shell; not yet the authenticated AIVO Web Platform.
- `phase-specifications/` - extracted Phase 01–62 source specifications,
  alongside the unchanged ZIP archives at the repository root.
- `test/` - Node behavior and security tests.

The Node core is modular but is not compiled as a shared library for Android,
Windows, or the browser. The platform projects currently have separate,
minimal entry points; shared authentication, task, and synchronization
contracts remain implementation work. The evidence-based progress record is
`PHASE_TRACKER.md`.

## Core principles

1. Explicit, auditable consent for sensitive capabilities.
2. Local-first processing where feasible.
3. Capability-oriented integration boundaries.
4. Cross-platform behavior based on platform-neutral core code.
5. Truthful status derived from implemented and tested behavior.

## Microphone policy

The baseline exposes an activation state machine that starts with microphone access
disabled. Access requires an explicit activation call and can be suspended. It does
not itself grant OS permission or perform recording. The Android Compose foundation
does not request microphone permission or start capture.
