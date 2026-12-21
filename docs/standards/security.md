# Security standards

Scope: authentication, authorization, Firestore security rules, secret management, and input protection. Rule IDs (`SEC-<n>`) are cited in plans, critiques, and reviews.

## SEC-1. Firestore production mode blocks direct browser access

Because all reads and writes go through the Express API via Firebase Admin SDK, `firestore.rules` must deny all direct client requests (`allow read, write: if false;`).

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

Source: `docs/ARCHITECTURE.md` (D2)

## SEC-2. Authenticate every mutating API route

Every `POST`, `PUT`, `PATCH`, and `DELETE` route in `api/` must run through the `requireAuth` middleware, which verifies the `Authorization: Bearer <token>` Firebase ID token via `admin.auth().verifyIdToken()` and returns `401 Unauthorized` if missing, malformed, or expired.

```javascript
router.post('/', requireAuth, createAccommodation);
router.put('/:id', requireAuth, updateAccommodation);
router.delete('/:id', requireAuth, deleteAccommodation);
```

Source: `docs/ARCHITECTURE.md` (D5)

## SEC-3. Enforce resource ownership on mutations

When creating an accommodation or classification type, set `createdBy` on the server from `req.user.uid` (never from `req.body`). Updates and deletes verify ownership (`doc.createdBy === req.user.uid`, or an admin custom claim if present) and return `403 Forbidden` when another user attempts to modify the record.

```javascript
if (existing.createdBy !== req.user.uid) {
  return res.status(403).json({ error: 'Forbidden: you can only modify your own records' });
}
```

Source: OWASP API1:2023 Broken Object Level Authorization

## SEC-4. Zero secrets in code or frontend bundles

Never place Firebase Admin service account credentials, private keys, or API secrets in `web/`, in committed files, or in logs. Load server secrets exclusively from `api/.env` via environment variables and verify `.gitignore` excludes them.

```javascript
const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!serviceAccountPath) {
  throw new Error('Missing GOOGLE_APPLICATION_CREDENTIALS environment variable');
}
```

Source: `docs/standards/git.md` (GIT-4)

## SEC-5. Restricted CORS and safe HTTP headers

Configure Express `cors()` with an explicit allowed origin from `process.env.CORS_ORIGIN` (default `http://localhost:5173`), disable `x-powered-by`, and limit JSON request body size (`express.json({ limit: '100kb' })`).

```javascript
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));
```

Source: Express security best practices

## SEC-6. Sanitize strings and prevent injection/XSS

Trim string inputs, enforce length and type bounds on the API, and render text in Vue templates with `{{ ... }}` interpolation (never `v-html` on user-provided data).

```vue
<p>{{ accommodation.vouchers.conditions }}</p>
```

Source: Vue security guide
