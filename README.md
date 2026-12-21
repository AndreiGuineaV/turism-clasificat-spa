# TurismClasificat

**TurismClasificat** is a full-stack single-page application for Romanian tourism that helps travelers verify whether an accommodation unit is officially classified to accept vacation vouchers (*vouchere de vacanță*) and holiday bonuses, while presenting the broader benefits and drawbacks of official tourism classification. Authenticated users can manage both classification types and accommodation records through full CRUD operations backed by an Express REST API and Cloud Firestore.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| Project workflow, architecture, roadmap, and standards | `AGENTS.md`, `docs/` | initial setup |

*(Features will be added automatically by `task-doc-updates` as each roadmap increment is completed.)*

## Requirements

- Node.js `>= 22` (developed on Node.js `24.13.0`)
- npm `>= 10`
- A Firebase project with Cloud Firestore (production mode) and Firebase Authentication (Email/Password) enabled

## Setup

Install dependencies for both the Express API (`api/`) and the Vue 3 SPA (`web/`):

```bash
npm --prefix api ci
npm --prefix web ci
```

Copy the environment templates (added during initial setup tasks) and fill in local credentials:

- `api/.env` (from `api/.env.example`)
- `web/.env` (from `web/.env.example`)
- Local Firebase Admin SDK service account key JSON (referenced by `GOOGLE_APPLICATION_CREDENTIALS` in `api/.env`, never committed)

## Configuration

| Setting | Meaning | Default |
| --- | --- | --- |
| `PORT` (`api/.env`) | Port for the Express REST API | `3000` |
| `CORS_ORIGIN` (`api/.env`) | Allowed frontend origin for CORS | `http://localhost:5173` |
| `GOOGLE_APPLICATION_CREDENTIALS` (`api/.env`) | Path to local Firebase Admin service account JSON | *(required)* |
| `VITE_API_BASE_URL` (`web/.env`) | Base URL for API calls from Vue (proxied in dev) | `/api` |
| `VITE_FIREBASE_API_KEY` (`web/.env`) | Firebase Web SDK API key (for Authentication only) | *(required)* |
| `VITE_FIREBASE_AUTH_DOMAIN` (`web/.env`) | Firebase Authentication domain | *(required)* |
| `VITE_FIREBASE_PROJECT_ID` (`web/.env`) | Firebase project ID | *(required)* |

## Run

Start the API and frontend development servers in two terminals:

```bash
npm --prefix api run dev
npm --prefix web run dev
```

The Vue 3 app runs at `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:3000`.

Seed test data into Firestore (available after `seed-test-data`):

```bash
npm --prefix api run seed
```

## Test

Run all automated tests (API `node:test` suite and frontend Vitest suite) and static linters:

```bash
npm --prefix api test
npm --prefix web test
npm --prefix api run lint
npm --prefix web run lint
```

Production build check for the frontend:

```bash
npm --prefix web run build
```

## Development workflow

Every change goes through the eight phases in `AGENTS.md` (from `task-scoping` to `task-doc-updates`). The files of a task are stored in `work/<slug>/` while it is open and moved to `work/done/<slug>/` after it is finished.
