# REPWISE three-client platform architecture

## Product architecture

- Web: existing React + Vite website, unchanged.
- iOS: Expo / React Native native application in `apps/mobile`.
- Android: Expo / React Native native application in `apps/mobile`.
- API: existing Node.js / Express service.
- Shared data: the current backend is SQLite-only. For the MVP, all clients can share one database when they use the same API instance and its SQLite file is on a persistent mounted disk. A future scale-out architecture needs a real shared database adapter; MongoDB is not implemented in this repository.

## Native mobile implementation

The app uses native navigation and controls, not a WebView. It now includes auth, three-step onboarding, native workout plans, active workout logging with sets/reps/load, elapsed and rest timers, exercise library, progress and measurement logging, personal records, AI coach conversation and account profile.

### API integration

- Auth: `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- Onboarding/profile: `PUT /api/profile`
- Training: `GET /api/plans`, `POST /api/plans`, `GET /api/workouts`, `POST /api/workouts`
- Exercise catalog: `GET /api/exercises`
- Progress: `GET /api/progress`, `POST /api/progress/measurement`
- AI coach: `GET /api/ai/conversations`, `POST /api/ai/coach`

Bearer token authentication is supported by the existing auth middleware. Mobile stores it in SecureStore. Browser auth remains on the existing HttpOnly cookie flow; no web auth rewrite is needed.

## Remaining delivery stages

1. AI workout-plan generation UI (a native manual plan builder is now included).
2. Native profile editor is implemented; subscription management remains blocked on real provider checkout verification.
3. Offline workout drafts and safe retry/sync.
4. Push notifications, deep links, analytics and crash reporting.
5. Admin experience (likely web-first).
6. Automated API / app tests, accessibility and physical-device QA.
7. EAS development, preview, TestFlight and Play internal builds.

## Production blockers and security notes

- `src/server/auth.ts` currently generates a random JWT secret when `JWT_SECRET` is absent. Production must configure a stable secret; do not silently rotate it on each process start.
- The backend is SQLite-only. Cross-device sync works when all clients call the same API instance. Mount a durable persistent disk and configure `DATABASE_PATH` for production. Multiple API instances with separate local disks will diverge; do not scale horizontally until a real shared database adapter and migration are implemented.
- The password-reset endpoint returns a preview reset code in the API response and has no email delivery integration. Replace it with a real email verification/reset flow before production.
- The current subscription checkout endpoint does not contact Stripe or Paystack or verify a payment; it marks payment succeeded based on server configuration. Do not expose paid checkout until provider session creation and webhook verification are implemented.
- Keep Gemini and payment credentials on the server.
- Repository currently tracks `.data/repwise.db`. Review its contents and retention requirements before removing it from version control; do not delete possible user data without confirmation.

## Release acceptance

- Sign up, login, restore session and logout on physical iOS and Android.
- Website and mobile changes sync to the same durable database.
- User data isolation verified between separate accounts.
- Workout session and measurement writes survive restarts and transient network failures.
- No secrets bundled in native app.
- EAS builds, TestFlight and Play internal testing complete.
