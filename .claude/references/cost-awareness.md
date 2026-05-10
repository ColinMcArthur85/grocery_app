# Cost Awareness

Load this file any time an implementation plan touches a paid third-party service.

---

## Guiding Question

Before using any paid service, ask: **Is there a free or cheaper alternative that's good enough for a two-person household app?**

This is not a commercial product. It's a household utility. The right trade-off is usually: free/cheap first, upgrade only when there's a concrete reason.

---

## Services to Watch

### Walmart / Instacart / Grocery APIs
- **Status:** Walmart does not have a public API for Click-and-Collect ordering. Options are: manual export (free), browser extension/automation (free, fragile), or unofficial SDKs (free, but may break).
- **Guidance:** Default to the simplest handoff — a formatted list Colin's wife can tap to open in the Walmart app. Don't build API automation until the manual version proves insufficient.

### AI / LLM APIs (Claude, Gemini, OpenAI)
- **Risk:** Per-call costs add up fast if AI is invoked on every page load or every consumption event.
- **Guidance:** Use AI only for specific high-value moments (e.g., smart categorization of a new item, not real-time stock suggestions). Batch calls where possible.

### Push Notifications (OneSignal, FCM, APNs)
- **Risk:** Some services charge after a free tier.
- **Guidance:** OneSignal's free tier covers a two-user app comfortably. FCM/APNs are free directly. Use native push if building a mobile app before reaching for a third-party service.

### Hosting / Database
- **Risk:** Cloud databases can incur costs if not sized correctly.
- **Guidance:** For a household app, SQLite (local/file-based) or the free tier of any managed DB (PlanetScale free, Supabase free, Railway free tier) is entirely sufficient. Don't provision a paid DB tier until it's clearly needed.

### Image Recognition (for barcode scanning)
- **Risk:** Vision APIs (Google Vision, AWS Rekognition) charge per request.
- **Guidance:** Use a client-side barcode scanning library first (ZXing, QuaggaJS, or native device camera APIs) — these are free. Only consider a cloud vision API if barcode lookup requires a product database lookup (like Open Food Facts, which is free).

---

## Free Resources Worth Knowing

| Service | Use case | Cost |
|---|---|---|
| Open Food Facts API | Product lookup by barcode | Free, open database |
| ZXing / QuaggaJS | Client-side barcode scanning | Free, open source |
| SQLite | Local database | Free |
| Supabase (free tier) | Hosted Postgres | Free up to 500MB |
| Railway (free tier) | Hosting | Free starter plan |
| Vercel (hobby tier) | Frontend hosting | Free |
| FCM (Firebase Cloud Messaging) | Push notifications | Free |

---

## Protocol

When a feature touches a paid service:

1. State the service and which tier/cost would apply
2. Propose at least one free/cheaper alternative
3. Let Colin decide before building
4. Note the decision in `colin-preferences.md` if it establishes a pattern
