# AIVO platform packaging preparation

This directory defines packaging targets and external prerequisites. It does not
contain secrets, certificates, keystores, provisioning profiles, or store
credentials.

## Current availability

The environment provides Java 17 and .NET, but it does not provide the Android
SDK, Gradle wrapper, Electron/Flutter tooling, Windows MSIX tooling, macOS/Xcode,
or iOS signing infrastructure.

## Targets

| Target | State | Required external infrastructure |
|---|---|---|
| Android APK/AAB | Configuration only | Android SDK, JDK, Gradle, signing keystore |
| Windows EXE/MSIX | Configuration only | Windows SDK/MSIX tools, signing certificate |
| Linux AppImage/DEB | Configuration only | AppImage tooling or dpkg-deb |
| iOS IPA | Blocked | macOS, Xcode, Apple certificate/profile/account |

## Verified Android artifact

The manual Android build produced a debug-signed APK:

- Size: 12,849 bytes
- SHA256: `5718D738263A6982C080F4F5AF62BC59A5B0F99707866FA8ADA26AB3DF06D1A7`
- Signature: verified with `apksigner`
- State: development/debug; not a release, store submission, or production-signed APK

No release artifact has been generated or signed until the corresponding
toolchain and credential environment are verified.
