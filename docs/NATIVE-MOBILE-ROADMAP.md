# REPWISE cross-platform architecture and delivery plan

## Architecture

- Web client: existing React 19 + Vite application at repository root.
- Native clients: Expo + React Native in `apps/mobile`, with native iOS and Android navigation and controls.
- API: existing Express service in `server.ts`; both clients use the same authenticated REST endpoints.
- Data: SQLite fallback is suitable for local development/single-instance use. Use the existing MongoDB integration for durable shared production storage and horizontal scaling.
- AI: Gemini calls remain server-side. Mobile clients must never receive provider secrets.

## Existing API used by mobile

- `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET /api/plans`
- `GET /api/workouts`
- `GET /api/progress`
- `GET /api/exercises`

The mobile app stores the bearer token in iOS Keychain / Android Keystore through Expo SecureStore. The existing website session flow is unchanged.

## Delivery phases

1. Native foundation: Expo app, native auth, home, plans, exercise catalogue and profile.
2. Workout experience: workout detail, active workout, set logging, rest timer, session completion and PRs.
3. Feature parity: onboarding, profile editing, AI coach, explore/content, favorites and subscriptions.
4. Platform services: push notifications, deep links, offline workout cache, analytics and crash reporting.
5. Production hardening: shared durable DB, rate limiting, secret rotation, API health monitoring, automated tests and store privacy requirements.
6. Release: EAS development/preview/production builds, TestFlight, Google Play internal testing, store metadata and review.

## Important security / production findings

- A JWT secret must be stable across server restarts and shared API instances; configure `JWT_SECRET` in production.
- `.data/repwise.db` is committed in the current repository. Treat it as a development/demo database only; do not deploy it as production user data. Remove it from version control in a separate security/data migration after confirming whether it contains any data that must be retained.
- The current password-reset endpoint returns a `previewResetCode` in the API response and does not send email. Replace this with a real verified email delivery flow before production.
- The server's built-in SQLite fallback is local disk state. Use the existing MongoDB option or another durable shared datastore for multi-instance deployments.
- Payment and Gemini credentials must stay server-side.
- Native app setup requires a public HTTPS API URL; no API hostname or production secrets are assumed here.

## Acceptance criteria before store submission

- Sign-up, sign-in, sign-out and session restoration on physical iOS and Android devices.
- User A cannot access User B's plans, workouts, measurements or AI conversations.
- Workout logging survives app restarts and network interruptions.
- Website and mobile changes sync through the same production database.
- No server secrets are present in the mobile bundle.
- Accessibility, small-screen layouts, empty/error/loading states and offline behavior are tested.
- EAS builds pass; TestFlight and Play internal testing completed.
