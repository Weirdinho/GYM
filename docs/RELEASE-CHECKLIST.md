# REPWISE release and operations checklist

## Backend
- [ ] Deploy one API instance with a durable mounted volume and set DATABASE_PATH.
- [ ] Configure a stable high-entropy JWT_SECRET.
- [ ] Configure GEMINI_API_KEY, RESEND_API_KEY, EMAIL_FROM.
- [ ] Configure RevenueCat secret API key, webhook auth and entitlement ID.
- [ ] Use HTTPS; verify backups and restore procedures.
- [ ] Migrate SQLite to a shared database before running multiple API instances.

## EAS and stores
- [ ] Run eas init; set EAS_PROJECT_ID.
- [ ] Confirm fit.repwise.app identifiers are owned/available.
- [ ] Configure Apple Developer, App Store Connect, Play Console and signing.
- [ ] Configure APNs and FCM credentials.
- [ ] Configure App Store / Play products and RevenueCat entitlement + offering.
- [ ] Set EAS environment variables for API origin and public RevenueCat keys.
- [ ] Build development clients and test on physical iOS and Android devices.
- [ ] Test fresh install, upgrade, deep links, offline mode, push, purchases, restore and subscription expiration.
- [ ] Add store screenshots, descriptions, support URL, privacy URL, age rating and disclosures.

## Legal and account controls
- [ ] Replace privacy policy contact placeholder with a real monitored contact.
- [ ] Publish privacy policy at a stable public HTTPS URL.
- [ ] Confirm account deletion and data retention meet applicable laws and store policies.
- [ ] Provide Terms of Use and fitness/health disclaimer.
- [ ] Confirm data processing disclosures for AI, analytics and subscription providers.

## Known functional boundaries
- Offline cache is per signed-in token scope; it is not a full encrypted offline database.
- Workout and body-weight writes queue offline; AI requests and plan creation need connectivity.
- Remote push delivery requires APNs/FCM/EAS credentials and physical-device validation.
- Store billing requires real App Store/Google Play products and RevenueCat configuration.
