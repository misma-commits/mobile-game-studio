---
name: build-android-aab
description: Build, sign and ship the Android .aab for the Play Store from the Mobile Game Studio project. Use when the user asks to build, release, publish or fix the Android/Capacitor build or GitHub Actions workflow.
---

# Build the Android .aab

The signed `.aab` is built in the cloud by
`.github/workflows/build-android.yml` (Node 22, JDK 21, Gradle 8.14.3,
`bundleRelease`). Do not try to produce the release bundle locally unless
the user has the Android SDK installed.

## Rules

- Signing comes only from GitHub Secrets:
  `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
  `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Never commit a keystore,
  `keystore.properties` or passwords.
- `versionCode` is the CI run number (`github.run_number`) — never reuse
  a versionCode that was already uploaded to Play.
- Without the secrets the workflow still runs and produces an **unsigned**
  `.aab` for testing only; say so plainly, it cannot go to the Play Store.
- Before any release: `npm run build` green locally, then
  `npx cap sync android`. The first Play Store upload of a new app must be
  done manually in Play Console.
- The Gradle wrapper jar is regenerated in CI; do not commit it.
- minSdk is 26 (adaptive icons in XML, no PNG mipmaps), target SDK 36.

## When the build fails

Read the Actions log first. Common causes: missing secrets (unsigned
fallback), wrong JDK (must be 21), stale web assets (run `cap sync`),
versionCode already used (bump via a new run).
