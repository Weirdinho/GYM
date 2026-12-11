# REPWISE native mobile app

A native React Native / Expo application for iOS and Android. It is not a WebView. The website remains the existing React + Vite application. All clients call the same Express API. The current database is SQLite; deploy one API instance with a persistent mounted disk so every client reads and writes the same database file.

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
- Editable athlete profile, account profile and sign out

## Shared API

The native client uses the existing server endpoints. Website and mobile clients remain separate front ends; user identity and data are shared through the backend.

## Important billing limitation

The existing subscription checkout API currently marks a user as Pro and records a successful payment after checking only whether a provider secret exists. It does not create a provider checkout session or verify a payment callback. The native app intentionally does not expose this endpoint as a real purchase flow. Do not enable subscriptions or advertise paid checkout until the server implements and verifies Stripe / Paystack transactions.

## Production deployment checklist

1. Configure a stable, high-entropy `JWT_SECRET` on the API service. The current auth module generates a random secret at process start if missing, which invalidates existing sessions after restarts and cannot validate tokens across multiple instances.
2. The current backend is SQLite-only. (The old `MONGODB_URI` example was misleading; there is no MongoDB adapter.) For the MVP, run one API instance, mount a persistent disk and set `DATABASE_PATH` to a path on that disk. All clients share records through that one API/database. Do not run multiple API instances with separate local disks. A future scale-out migration requires a real shared database adapter and data migration.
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

Native subscription checkout, push notifications, offline-first sync, app deep links, and a full admin console. Do not advertise these as available until implemented and tested.
