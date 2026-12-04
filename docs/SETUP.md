# Development setup

## Baseline

The Node core uses standard Node.js modules. Android UI dependencies are resolved by
Gradle; optional AI, account, media, and cloud integrations require separately
configured services and credentials.

## Prerequisites

- Git
- Node.js 20 or newer
- npm
- Android builds: Java 17 and Android SDK 36; use the checked-in Gradle wrapper.
- Windows builds: .NET 10 SDK.

The Windows entry point is currently a console application, the Web project is a
static shell, and video/photo modules are core models rather than full editors.
Other platform toolchains and external integrations may not be configured.

## Commands

```powershell
npm test
npm run build
npm start
```

The test command uses the built-in Node test runner. Android debug builds can be
started with:

```powershell
Push-Location platforms/android
.\gradlew.bat :app:assembleDebug
Pop-Location
```

The GitHub Actions workflow also builds the supported Node, Windows, and Android
targets. A successful build alone does not complete a phase; see
`PHASE_TRACKER.md`.

## Security defaults

- Microphone access is denied until explicit activation.
- Activation must be intentional and can be revoked.
- Secrets belong in environment variables or approved secret stores, never source control.
- Backend and external-service credentials are not required by the baseline.
