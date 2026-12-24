# CampusCart private pilot

This is a **sandbox**, not a launch-ready regulated payments service. Hosted persistence is per signed-in ChatGPT account and sample inventory is illustrative. User-created inventory and messages stay inside the user's pilot workspace. Do not enter student identifiers or real payment information.

## Implemented
- Responsive marketplace and installable PWA manifest; service worker caches only static image assets.
- Account-scoped D1 persisted demo membership, verification expiry after six calendar months, ₹25 one-time simulated registration, buy/rent categories, saved items, listing create/delete, message drafts.
- Reservation → received → simulated payout (7.5% illustrative platform commission), cancellation and rental return.
- Category preference learning from view/save/reserve interactions; comparable-based pricing against sample listings. This is a lightweight recommendation/estimation baseline, not a trained production fraud or vision model.
- Authenticated state and server-side validation for every mutation.

## Before real launch
1. Student identity provider or institution-approved email domains, verified email OTP delivery, rate limits, and document review, encrypted uploads, retention/deletion policy, and a moderation workflow. Insert no raw ID cards into the current pilot.
2. Marketplace backend with normalized shared inventory, seller authorization, real multi-user messaging, transaction concurrency control, stock locking, audit logs, reporting, refund/dispute process, and separate payouts/ledger.
3. Payment gateway merchant onboarding with an authorized marketplace/split-settlement product, verified callbacks/webhooks, idempotency, transaction reconciliation, seller onboarding, and approved receipt-confirmed settlement logic. Never collect funds using the demo API. Set gateway credentials only in environment secrets, never client code.
4. Train and evaluate ranking/price models on consented actual data, handle cold-start, and monitor bias, performance, fraud, and model drift.
5. Run security/privacy/accessibility/integration testing and policy/legal reviews; deploy public app with own identity system and verified production configuration.
6. Native Android: create Android wrapper or native client against production APIs, sign Android App Bundle, test devices, configure Play Console and satisfy store policies. PWA is not a native Play Store application.

Original generated photographs are illustrative, not photos of actual listings. University names and seller names are samples, not institutional affiliation or endorsements.

## Source
Standard Vinext/Cloudflare Workers project with migrations in drizzle/. See README.md for CampusCart V2 setup and docs/STARTER_REFERENCE.md for starter internals.

## V2 identity and institution lab

- Camera or gallery: local browser file capture, preview and image quality checks. Only a synthetic demo image should be selected. The optional localhost-only screening lab is in `ai_service/`. It runs experimental image and portrait classifiers in memory, with no automatic identity decision or document retention.
- College partnerships: register a sample university and .test/.invalid domain. An institution-scoped fictional roster is imported from CSV or typed directly, with DEMO- student IDs and corresponding sample emails. The server persists only combined match fingerprints and counts in the signed-in account's existing D1 workspace, and performs exact matching on the server. This is not real partnership approval or access to campus databases.
- Built-in assistant: retrieval over app guidance. An optional locally running Python service uses Ollama for language-model answers; it is not enabled on the hosted Site.
- Any real launch requires the college's documented authorization, verified institution administrator accounts and role permissions, secure roster import/rotation and keyed HMAC with a server-managed secret, purpose-limited data/consent, revocation and audit, expiry enforcement, a human review process, false-positive testing, and verified real email / SSO. The unkeyed salted sample fingerprints must not be used for real student IDs or email addresses. Do not store real ID images in this pilot.
- The hosted private Site remains sandbox only. See ai_service/README.md for optional localhost models.

## V2.1 applied ML portfolio edition

This release preserves V2's UI and sample flows and adds measurable, trained synthetic-data price, ranking and advisory anomaly models, a catalogue-grounded assistant, an ML Lab, bounded API payloads, optimistic workspace revisions and testable order/expiry rules. Training, held-out evaluation, data hashes, JSON model export, Jupyter notebook and automated inference parity tests are included. See docs/MODEL_CARD.md. Payment, institutional authorization, real student verification, multi-user trading and validation on actual fraud/transactions remain unimplemented. The model score does not approve/reject identities or block listings.
