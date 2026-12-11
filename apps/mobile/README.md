# REPWISE native mobile app

REPWISE has three clients: the existing React + Vite website and separate native React Native / Expo applications for iOS and Android. The native apps are not WebViews. CI validates the mobile TypeScript/Expo configuration and also runs the existing web/backend typecheck and production build. All clients use the same Express API and shared SQLite database.

## Requirements

- Node.js 22.13+ (required by Expo SDK 58)
- EAS CLI (npm install -g eas-cli)
- An EAS project linked with eas init
- A public HTTPS API origin
- A physical iOS or Android device for push and real store billing tests

## Local development

~~~bash
cd apps/mobile
npm install
npx expo install --fix
npx expo-doctor
~~~

Copy .env.example to .env and set EXPO_PUBLIC_API_URL. Store public RevenueCat SDK keys here when configured. Never put RevenueCat secret API keys, JWT secrets, Gemini keys, Resend keys or webhook secrets in Expo public variables.

~~~bash
npx expo start
~~~

Use the SDK 58-compatible Expo Go release for quick UI testing. Real RevenueCat purchases and remote push notification testing require an EAS development/preview build with native modules and platform credentials.

## Native features

- Email/password registration, login, email password-reset flow
- Secure bearer-token storage using Expo SecureStore
- Athlete onboarding and editable training profile
- Home dashboard, exercise library, manual and AI-generated workout plans
- Active workout execution, set/reps/load logging, timers and session history
- Progress measurements, workout history and personal records
- Gemini-powered AI Coach
- Encrypted offline cache for previously loaded GET responses (AES-GCM key held in iOS Keychain / Android Keystore)
- Encrypted offline queue for workout sessions and body-weight measurements; queued writes use server idempotency keys and sync when connectivity returns
- Local daily workout reminder and remote push registration
- RevenueCat-powered App Store / Google Play subscription purchase and restore UI
- Account deletion and in-app privacy information
- REPWISE custom-scheme deep link route: repwise://reset-password?email=...&code=...

## Offline behaviour

Previously loaded API GET responses are cached per signed-in token scope. Workout sessions and body-weight measurements can be queued when the network is unavailable and are replayed after connectivity returns. The server stores mutation IDs and returns the original result for duplicate retries. AI Coach messages and plan creation currently require a live connection. Sign out preserves the pending queue for the same account; a different account cannot sync another user's queue.

## Push notifications

1. Run eas init and set EAS_PROJECT_ID in the EAS environment.
2. Configure APNs credentials in Apple Developer / EAS and Firebase Cloud Messaging credentials for Android.
3. Build and install a development or preview build on a physical device.
4. Enable notifications in Profile → Notification preferences.
5. REPWISE registers the Expo push token against the authenticated account. Workout completion sends a best-effort push confirmation. The local 6 PM reminder works independently of the push service.

## Mobile subscriptions (RevenueCat)

Create iOS and Android apps in RevenueCat, configure matching monthly/yearly products and a pro entitlement, and connect the products to App Store Connect and Google Play Console.

Mobile/EAS public environment variables:
- EXPO_PUBLIC_REVENUECAT_IOS_KEY
- EXPO_PUBLIC_REVENUECAT_ANDROID_KEY
- EXPO_PUBLIC_API_URL
- EAS_PROJECT_ID

API server secrets:
- REVENUECAT_SECRET_API_KEY
- REVENUECAT_WEBHOOK_AUTH
- REVENUECAT_PRO_ENTITLEMENT_ID=pro

Set a RevenueCat webhook URL to https://YOUR_API/api/subscriptions/revenuecat/webhook and configure the exact Authorization secret. Server-side entitlement refresh calls RevenueCat's subscriber API. The old unsafe checkout route is disabled; it no longer upgrades users just because a provider secret exists. Cancellation is managed in the Apple/Google store account and expiration events are synced by RevenueCat.

Real purchases require a development build and store products/test accounts. Expo Go cannot validate store billing.

## Password reset email

Configure Resend with server-side RESEND_API_KEY and a verified sender in EMAIL_FROM. Without these values, the API returns a configuration error and never exposes reset codes in an API response. Reset codes expire after 15 minutes.

## EAS builds

Set EAS_PROJECT_ID and public API/RevenueCat keys in EAS build environment variables, then:

~~~bash
eas build --profile development --platform all
eas build --profile preview --platform all
eas build --profile production --platform all
~~~

The iOS bundle ID and Android application ID are currently fit.repwise.app; confirm ownership/availability before store submission.

## Shared backend deployment

The backend currently uses Node's built-in SQLite. For the MVP, run exactly one API instance, mount a durable persistent volume, and set DATABASE_PATH to the database file on that volume. Back up the SQLite database and its WAL safely. Do not scale horizontally or use ephemeral storage. Move to a true shared database adapter before multiple API instances.

Required server configuration:
- Stable high-entropy JWT_SECRET
- DATABASE_PATH on persistent storage
- GEMINI_API_KEY for AI
- RESEND_API_KEY and EMAIL_FROM for password reset
- RevenueCat secrets listed above for store subscription verification

## Release blockers requiring owner credentials or physical-device verification

- Configure EAS project, Apple Developer / App Store Connect and Google Play Console accounts and signing credentials.
- Configure APNs and FCM credentials and test real push delivery.
- Create and approve subscription products in both stores and configure RevenueCat.
- Supply a real monitored privacy/support contact and publish the privacy policy at a stable public URL.
- Review store-specific privacy disclosures, account deletion policy, age rating and nutrition/fitness disclaimers.
- Test account deletion, password reset email delivery, purchases, restore and subscription expiry on real devices.
- Verify persistent-volume backups and recovery; plan migration from SQLite before horizontal scaling.

No code change can create the owner's store accounts, signing certificates, EAS project, payment products or verified legal contact details.
