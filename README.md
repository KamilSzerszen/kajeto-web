# Kajeto web

[![CI](https://github.com/KamilSzerszen/kajeto-web/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/KamilSzerszen/kajeto-web/actions/workflows/ci.yml)

Backend and architecture decisions: [kajeto-backend](https://github.com/KamilSzerszen/kajeto-backend).

A thin mobile web client (PWA) for [Kajeto](https://github.com/KamilSzerszen/kajeto-backend), an app for tradespeople: log in, add a client and a job, record payments, see what is **still owed** ("Do odebrania") and keep a shopping list. The UI is in Polish, the code in English.

The app is built for a phone-width screen (360–430 px); on a desktop it is the same column, centred. No offline mode yet (a separate stage).

| Start | New job | Job with payments | Shopping |
|---|---|---|---|
| ![Start](docs/screens/1-start.png) | ![New job](docs/screens/2-nowe-zlecenie.png) | ![Job](docs/screens/3-zlecenie.png) | ![Shopping](docs/screens/4-zakupy.png) |

## Stack

React 19, TypeScript, Vite, TanStack Query, React Router, `oidc-client-ts` (Keycloak, Authorization Code + PKCE), CSS modules. API types are **generated from the backend's OpenAPI** (`openapi-typescript`, client `openapi-fetch`). Tests: Vitest + Testing Library, Playwright (end to end). CI: GitHub Actions (lint, typecheck, tests, build).

## Run it with the backend

```bash
# 1. in the backend repo: start the stack (Keycloak, gateway, jobs-service, databases)
cd ../fachowcy-bckend && cp .env.example .env
docker compose --profile apps up -d        # wait until everything is healthy

# 2. here
npm install
npm run dev                                 # http://localhost:5173
```

Backend: <https://github.com/KamilSzerszen/kajeto-backend> (README, "Run locally", for building the images). The dev server proxies `/api` to the gateway on `:8080`, so there is no CORS to configure. Keycloak runs on `:8180`; the realm `kajeto` needs the public client `kajeto-web`, so after pulling a changed realm file run `docker compose down -v` in the backend and start again.

Test accounts (dev only, password `dev-only-password`): `dev-owner` and `dev-owner-2`, two separate tradespeople that never see each other's data.

## How login works

On start without a token the app redirects to Keycloak (Authorization Code + PKCE). If the Keycloak SSO session is alive (the dev realm keeps it for 7 days), you are signed in without a password. Tokens are kept in `sessionStorage` only, never in `localStorage`, and renewed silently. A `401` from the API sends you back to the login.

## Types from OpenAPI

`openapi/jobs-service.json` is a snapshot of the backend's OpenAPI and `src/api/schema.d.ts` is generated from it. With the backend running, `npm run api:types` refreshes both. If the backend renames a field, `npm run typecheck` fails where the old name is used.

## Tests

```bash
npm run lint && npm run typecheck
npm test                 # Vitest: money, phone, forms, 400/401/404/409 handling
npm run e2e              # Playwright, needs the live stack, local only
```

End-to-end scenario (`e2e/scenario.spec.ts`): log in as `dev-owner`, add a client and a job, add two payments and check "do zapłaty", tick a shopping item off, then log in as `dev-owner-2` and check that none of it is visible. For a clean run: `docker compose down -v`, start the stack, `npm run e2e` (the dev server starts by itself).

## Scenario for a screen recording (20–40 s)

1. Open the app on a phone-sized window (390 × 844). The start screen shows "Do odebrania" and the jobs.
2. **+ Nowe** → "+ Nowy klient" → name, phone, "Remont łazienki", price, deposit → **Załóż zlecenie**.
3. On the job: "Do zapłaty" shows price minus deposit. **+ Dodaj wpłatę** twice; the amount drops.
4. Add a shopping item to the job, open **Zakupy**, filter by a store, tick an item off.
5. Back on **Zlecenia**: "Do odebrania" has changed.

Screenshots for `docs/screens/` are produced by `node scripts/screens.mjs` on a fresh stack (it seeds realistic data first).

## Not in this version

Offline mode and service worker, receipts, photos, voice notes, hours, workers, results, documents (screens exist in the mockup, the backend does not have them yet). The "Dodaj" menu shows them greyed out as "wkrótce".
