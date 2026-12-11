# REPWISE native mobile app

This is the native iOS and Android client for the existing REPWISE platform. It is a real React Native / Expo application, not a WebView wrapper. The existing React + Vite website remains the web client.

## Requirements

- Node.js 20.19.4 or newer
- Expo Go for local device previews, or EAS Build for installable binaries
- A deployed REPWISE API URL

## Setup

```bash
cd apps/mobile
npm install
```

Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the public HTTPS URL of the existing Express API. Do not put Gemini, Stripe, Paystack, JWT or other server secrets in Expo public environment variables.

Start the app:

```bash
npx expo start
```

Scan the QR code with Expo Go, or press `a` / `i` to open an available emulator. iOS simulator builds require macOS; EAS cloud builds can produce iOS binaries from Windows.

## Current native screens

- Email/password sign in and account creation
- Home dashboard with synced workout, plan and body-weight summary
- Saved workout plan list
- Exercise library
- Account profile and sign out

The app stores the API bearer token with Expo SecureStore and calls the existing Express API. It does not embed the website in a WebView.

## API and production deployment

The current backend is a Node/Express service with a local SQLite fallback and optional MongoDB mode. A local SQLite file is not a shared production database across multiple server instances. For real cross-device account sync, deploy the API with a durable shared database (MongoDB is already an optional configured mode), set a stable `JWT_SECRET`, configure `GEMINI_API_KEY` and payment secrets only on the server, and set `EXPO_PUBLIC_API_URL` to that API.

The native app uses bearer tokens returned by the existing auth endpoints. The website continues to use its existing same-origin session-cookie flow.

## App Store release

Use EAS Build after configuring Apple Developer and Google Play developer credentials:

```bash
npx eas-cli build --platform all
```

Set the final iOS bundle identifier and Android application ID before first store submission. Add privacy policy, account deletion, store screenshots, app icon/splash assets and required privacy disclosures before release.

## Known follow-up work

The initial native foundation connects authentication, dashboard, saved plans, exercise catalogue and profile. Native workout logging, AI coach chat, onboarding/profile editing, subscription checkout, push notifications, offline caching and admin tools still need dedicated native screens and end-to-end validation. These are not represented as completed features.
