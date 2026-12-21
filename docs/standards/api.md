# API & Firestore standards

Scope: Express REST API (`api/`), validation, error handling, and Cloud Firestore NoSQL modeling. Rule IDs (`API-<n>`) are cited in plans, critiques, and reviews.

## API-1. ES Modules and layered structure

Use JavaScript ES Modules (`"type": "module"`) and separate HTTP routing, validation, domain/Firestore services, and middleware (`src/routes/`, `src/validators/`, `src/services/`, `src/middleware/`, `src/config/`). Export the Express `app` separately from `server.js` so tests can run against `app` without binding a fixed port.

```javascript
// api/src/app.js
import express from 'express';
export function createApp() {
  const app = express();
  app.use(express.json());
  return app;
}
```

Source: Express best practices & `node:test` testability

## API-2. RESTful resource naming and accurate HTTP status codes

Use plural kebab-case nouns under `/api/` (`/api/accommodations`, `/api/classification-types`) and return accurate HTTP status codes: `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error`.

```javascript
res.status(201).json({ id: created.id, ...created });
```

Source: REST API design guidelines

## API-3. Strict server-side validation and payload allow-listing

Validate every request body, route parameter, and query parameter before touching Firestore. Reject invalid data with `400 Bad Request` and structured field errors; never spread raw `req.body` directly into Firestore writes.

```javascript
const errors = validateAccommodationPayload(req.body);
if (errors.length > 0) {
  return res.status(400).json({ error: 'Validation failed', details: errors });
}
```

Source: OWASP API Security & project grading criteria

## API-4. Centralized error handling and consistent JSON error format

Route handlers forward unexpected errors via `next(err)` to a single Express error-handling middleware that logs the error server-side and returns a consistent `{ error, details? }` JSON response without leaking stack traces in production.

```javascript
export function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
}
```

Source: Express error handling guide

## API-5. NoSQL denormalization for single-read views

Model Firestore documents around application reads: embed the `classificationType` summary (`id`, `name`, `ratingUnit`, `isOfficialClassification`) inside each `accommodations` document and store structured maps (e.g., `capacity.byRoomType`) instead of SQL-style join collections.

```javascript
const docData = {
  name,
  classificationType: { id: typeDoc.id, name: typeDoc.name, ratingUnit: typeDoc.ratingUnit, isOfficialClassification: typeDoc.isOfficialClassification },
  capacity: { totalRooms: single + double + suite, byRoomType: { single, double, suite } },
};
```

Source: `docs/ARCHITECTURE.md` (D3)

## API-6. Atomic multi-document consistency via batches and transactions

Whenever a write affects denormalized copies or counters (updating a `classificationType`, creating/deleting an accommodation, or updating room counts), use Firestore `db.batch()` or `db.runTransaction()` with `FieldValue.increment()`. Reject deleting a `classificationType` with linked accommodations using `409 Conflict`.

```javascript
const batch = db.batch();
batch.update(typeRef, updatedFields);
linkedSnapshot.forEach((doc) => batch.update(doc.ref, { classificationType: updatedSummary }));
await batch.commit();
```

Source: `docs/ARCHITECTURE.md` (D3, D4)

## API-7. Domain consistency for voucher eligibility

An accommodation may have `vouchers.accepted === true` only when `classification.status === 'active'` and `classificationType.isOfficialClassification === true`, with at least one valid provider (`Edenred`, `Pluxee`, `Up Romania`). Enforce this invariant in the API validator regardless of client input.

```javascript
if (vouchers.accepted && (classification.status !== 'active' || !classificationType.isOfficialClassification)) {
  errors.push({ field: 'vouchers.accepted', message: 'Only actively classified official units can accept vacation vouchers' });
}
```

Source: Romanian tourism classification & vacation voucher regulations
