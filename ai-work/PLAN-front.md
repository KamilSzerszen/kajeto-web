# Plan: Kajeto web (cienki front PWA)

Model: Sonnet. Status: **zaakceptowany przez właściciela (2026-12-06) z poprawkami z sekcji „Decyzje po akceptacji"**.

## Co już sprawdziłem
- Makieta: paleta (tło `#F4F2EE`, tekst `#1B1F23`, akcent `#C2410C`, szarości `#5A6067`/`#E7E3DB`, zieleń `#166534`/`#DCFCE7`), fonty Archivo (nagłówki) + Inter, karty 16 px, przyciski min. 44–48 px, dolna nawigacja. To przeniosę 1:1 jako zmienne CSS.
- Backend: README + `http/etap1.http`. Klienci, zlecenia, wpłaty (+ `/payments/summary`), zakupy. Wszystkie endpointy przyjmują opcjonalne `id` generowane po stronie klienta, więc `crypto.randomUUID()` zadziała. Bramka (`:8080`) routuje `/api/v1/{jobs,clients,payments,shopping-items}/**`, **nie** routuje OpenAPI. Realm ma już klienta `kajeto-app` (z `directAccessGrants`), więc dla frontu dodaję osobnego, ściślejszego `kajeto-web`.
- OpenAPI jest tylko w `jobs-service` (`:8081/v3/api-docs`). Typy generuję z tego adresu i **commituję migawkę** `openapi/jobs-service.json` (żeby CI i świeży klon działały bez backendu). Skrypt `npm run api:types` odświeża migawkę i typy.

## Krok 0: backend (PR `chore/web-client`, bez łączenia)
1. `realm-kajeto.json`: publiczny klient `kajeto-web`, PKCE S256, redirect `http://localhost:5173/*`, web origins `http://localhost:5173`, bez direct access grants.
2. Front woła `/api` przez proxy Vite (`/api` → `localhost:8080`), więc **CORS w bramce niepotrzebny**. Keycloak (`:8180`) wymaga web origins dla zapytań tokenowych z przeglądarki, to załatwia punkt 1.
3. README backendu: jedna linijka o froncie.
Uwaga: realm importuje się tylko przy pierwszym starcie Keycloaka, więc potrzebne `docker compose down -v` (to samo robi scenariusz e2e).

## Stos (zgodnie ze zleceniem) i jedna decyzja
React + TS + Vite, TanStack Query, React Router, `oidc-client-ts`, `openapi-typescript` + `openapi-fetch`.
**CSS modules** zamiast Tailwinda: makieta ma własny, mały system (kilka kolorów, jedna siatka), a zmienne CSS + moduły dają go wiernie bez konfiguracji i bez zależności.

## Ekrany i trasy
| Trasa | Ekran (makieta) |
|---|---|
| `/login` (callback `/auth/callback`) | przekierowanie do Keycloaka |
| `/` | Start: kafelek „Do odebrania", W trakcie / Zaplanowane (rozwinięte), Zrobione (zwinięte), lupa, „+ Nowe" |
| `/nowe` | Nowe zlecenie (klient z listy + wyszukiwarka albo nowy klient w formularzu) |
| `/zlecenie/:id` | dane + edycja, status, do zapłaty / nadpłata, wpłaty (CRUD), zakupy zlecenia, usunięcie z potwierdzeniem |
| `/zakupy` | lista zbiorcza niekupionych, filtr sklepu, szybkie dopisywanie, odhaczanie |
| menu „Dodaj" | tylko jeśli czytelniej: wyszarzone „wkrótce" |
Dolna nawigacja: Start, Zakupy (+ „Dodaj"). Statusy backendu: PLANNED = Zaplanowane, IN_PROGRESS = W trakcie, DONE = Zrobione, CANCELLED pokazuję jako „Anulowane" na ekranie zlecenia (na Starcie ukryte, ale wyszukiwanie je znajduje).

## Struktura folderów
```
kajeto-web/
  ai-work/  docs/screens/  e2e/  openapi/  public/ (manifest, ikona K)
  src/
    api/        klient (openapi-fetch), schema.d.ts (generowany), obsługa błędów (ProblemDetails, 401/404/409)
    auth/       oidc config, AuthProvider, RequireAuth
    features/   jobs/ clients/ payments/ shopping/   (hooki TanStack Query + komponenty)
    lib/        money.ts (PLN), phone.ts, dates.ts
    ui/         Button, Card, Field, Chip, Sheet, BottomNav...
    styles/     tokens.css (paleta/fonty z makiety)
    routes/
```

## Jak działa logowanie (prosto)
Po wejściu bez sesji front odsyła przeglądarkę do strony logowania Keycloaka, razem z jednorazowym „zamkiem" (PKCE: front losuje sekret, wysyła jego odcisk). Po zalogowaniu Keycloak oddaje przeglądarkę z krótkim kodem, a front wymienia kod na token, pokazując oryginalny sekret; sam kod bez sekretu jest bezużyteczny, więc podsłuch nic nie daje. Token trzymam w `sessionStorage` (obsługuje to `oidc-client-ts`, zero `localStorage`), odświeża się po cichu przez refresh token; wylogowanie czyści sesję i kończy ją w Keycloaku. Każde zapytanie niesie `Authorization: Bearer`; 401 → czyszczenie sesji i powrót do logowania.

## Obsługa błędów API
Jedna warstwa: 400 Problem Details → mapowanie `errors[]` na pola formularza; 409 → toast „Ktoś zmienił to w międzyczasie, odświeżam" + `invalidateQueries`; 404 → „Nie znaleziono" + powrót na Start; 401 → logowanie. Dokładny kształt pól błędów odczytam z OpenAPI/odpowiedzi na żywym stosie przed pisaniem mapowania.

## Testy
- Vitest + Testing Library: `money` (PLN, przecinek), `phone` (jak backend: 9 cyfr, opcjonalne +48, spacje/myślniki → `+48XXXXXXXXX`), formularz zlecenia (walidacja, 400 → pola), 409 i 401 w warstwie API.
- E2E Playwright (lokalnie, opis w README): logowanie → klient + zlecenie → dwie wpłaty → „do zapłaty" → odhaczona pozycja zakupów → `dev-owner-2` nie widzi zlecenia. Stan świeży: `docker compose down -v`.
- CI (GitHub Actions): lint, typecheck, vitest, build. Bez progu pokrycia.

## Gałęzie i PR-y (łańcuch)
0. backend `chore/web-client` (PR do `main` backendu)
1. `chore/scaffold`: Vite, CSS tokens, logowanie, klient API, typy, PWA manifest, CI, README szkielet
2. `feat/jobs-ui`: Start, Nowe zlecenie, Zlecenie, wpłaty
3. `feat/shopping-ui`: Zakupy, e2e, zrzuty, finalne README
Repo `KamilSzerszen/kajeto-web` (publiczne) tworzę dopiero po Twoim „ok"; commity Conventional Commits po angielsku. Po każdym ekranie sprawdzam go w przeglądarce 390 × 844 względem makiety. Zrzuty 4 ekranów na realnych danych do `docs/screens/`.

## Ryzyka
- Realm Keycloaka importuje się raz → trzeba odtworzyć wolumen (opisane w README).
- Typy z OpenAPI: jeśli springdoc nie opisuje pól Problem Details/`id` dokładnie, dopiszę wąskie ręczne typy dla błędów, nie dla encji.
- Sesja w `sessionStorage` ginie po zamknięciu karty (świadomy kompromis bezpieczeństwa; w PWA „z ekranu głównego" trzeba będzie logować się ponownie).
- Zakres makiety jest większy od backendu: trzymam się listy ze zlecenia, bez martwych przycisków.
- Zrzuty i test w przeglądarce wymagają działającego stosu Docker.

## 3 plusy i 3 minusy
Plusy: (1) zero kosztów, działa w telefonie bez sklepu; (2) typy z OpenAPI wyłapują zmianę kontraktu na etapie `typecheck`; (3) osobne repo i CI = wizytówka dla rekruterów.
Minusy: (1) bez offline i service workera apka nie działa bez zasięgu (wbrew zasadzie nr 1 produktu, odłożone na osobny etap); (2) PWA ma słabszą integrację z telefonem niż natywna (powiadomienia, aparat); (3) token w `sessionStorage` wymaga ponownego logowania po zamknięciu karty.

## Decyzje po akceptacji
- Token zostaje w `sessionStorage` (nigdy `localStorage`). Na starcie bez tokenu front przekierowuje do Keycloaka, który przy aktywnej sesji SSO loguje bez hasła; w realmie dev włączam „Remember me" i wydłużam SSO Session Idle/Max do kilku dni (7 dni), żeby ponowne logowanie po zamknięciu karty było praktycznie niewidoczne.
- README backendu dostaje zdanie, że po zmianie realmu trzeba zrobić `docker compose down -v`.

## Wynik
(uzupełnię po wykonaniu)
