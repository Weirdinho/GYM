# REPWISE native mobile app

A native React Native / Expo application for iOS and Android. It is not a WebView. The website remains the existing React + Vite application. All clients call the same Express API and share the same user records when the API is deployed against a shared durable database.

## Requirements

- Node.js 20.19.4+
- Expo Go or iOS / Android emulator
- Public HTTPS URL for the REPWISE API

## Install and run (Windows, macOS, Linux)

```bash
cd apps/mobile
npm install
```

Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the deployed API origin. Never place Gemini, JWT, payment or other server secrets in Expo public variables.

```bash
npx expo start
```

Scan the QR code with Expo Go, or press `a` to open Android. iOS simulator requires macOS; EAS cloud builds can build iOS from Windows.

## Native functionality currently implemented

- Email/password sign-in and account registration
- Three-step athlete onboarding saved through `PUT /api/profile`; server creates the starter plan
- Secure token persistence through Expo SecureStore (iOS Keychain / Android Keystore)
- Dashboard, saved plans and native workout execution
- Set/repetition/load logging, elapsed workout timer, rest countdown and session save
- Exercise library
- Progress, measurement logging, workout history and personal records
- AI Coach conversations using server-side Gemini
- Account profile and sign out

## Shared API

The native client uses the existing server endpoints. Website and mobile clients remain separate front ends; user identity and data are shared through the backend.

## Production deployment checklist

1. Configure a stable, high-entropy `JWT_SECRET` on the API service. The current auth module generates a random secret at process start if missing, which invalidates existing sessions after restarts and cannot validate tokens across multiple instances.
2. Configure `MONGODB_URI` and verify every API data path uses the shared durable database. The current SQLite mode stores data on local disk and is not a shared multi-instance production database.
3. Configure `GEMINI_API_KEY` server-side to enable AI Coach and AI plan generation.
4. Set `EXPO_PUBLIC_API_URL` to the HTTPS API origin.
5. Configure final bundle identifiers, icons, splash artwork, privacy policy, account deletion and store disclosures before submission.

## Builds

```bash
npx eas-cli build --platform android --profile preview
npx eas-cli build --platform ios --profile preview
npx eas-cli build --platform all --profile production
```

## Still to build

Native plan creation / AI plan generation UI, editable profile, subscription checkout, push notifications, offline-first sync, app deep links, and a full admin console. Do not advertise these as available until implemented and tested.
