# Rozhodnutia pri implementácii (docs/decisions.md)

Tento súbor dokumentuje rozhodnutia pri implementácii aplikácie **Kalorické tabuľky** podľa AGENTS.md, sekcia 10.

## 1. Tech stack —Frontend (rozhodnuté)

| Vrstva | Voľba | Odôvodnenie |
|--------|-------|-------------|
| Frontend | React 19 + TypeScript + Vite | Odporúčané v AGENTS.md §3 |
| Styling | Tailwind CSS | Rýchly mobile-first UI, WCAG AA kontrast |
| PWA | vite-plugin-pwa (generateSW) | Manifest, service worker, offline cache, inštalácia na plochu |
| Routing | React Router DOM | Jednoduché navigovanie medzi obrazovkami |
| Nasadenie | Vercel (free tier) | HTTPS zadarmo, prístupný z môdu bez lokálnej siete, PWA kompatibilné |
| Mock backend | `src/services/api.ts` (in-memory) | Rýchly MVP frontend bez nutnosti bežiaceho Spring Boot backendu; nahraditeľný |

## 2. Backend (plánované, nie ešte implementované)

Podľa AGENTS.md §3 má byť backend **Java 21 + Spring Boot 3** (Web, Security, Validation, Data JPA), **PostgreSQL**, **Flyway**.  
Aktuálny `src/services/api.ts` je mock vrstva s rovnakými funkciami, ktorú možno nahradiť volaniami na `/api/*` endpointy backendu bez zmeny frontendových komponentov.

**Rozhodnutie:** V tejto fáze sa implementuje len frontend s mock backendom, aby bolo možné okamžito otestovať UI/PWA. Backend sa doplní v najbližšej fáze.

## 3. AI analýza

- **Model:** Claude Vision API (volané iba z backendu, kľúč nikdy v kliente — NFR-2)
- **Výstup:** Štruktúrovaný JSON s položkami, súčtom, rozsahem kcal, predpokladmi (FR-7, FR-8)
- **Mock:** V `api.ts` je simulovaná AI odpoveď (ryža, kuracie prsia, chlieb) s realistickými nutrientmi
- **FAKE_AI režim:** Pre manuálne testovanie je möglich spustiť frontend bez backendu (mock vracia pevnú odpoveď do ~2,5 s)

## 4. Autentifikácia

- Jeden účet, vytvorený seedom (FR-1)
- Prihlásenie heslom, simulácia HttpOnly Secure SameSite cookie cez `localStorage` (FR-2)
- Žiadna verejná registrácia
- Rate limiting / lockout sa implementuje na backendu (FR-4)

## 5. Jazyk a UI

- UI v **slovenčine** (NFR-13)
- Mobile-first, veľké tap targety (≥44 px), tlačidlo fotky v dosahu palca (NFR-12)
- Tón textov nehodnotí a nemoralizuje (NFR-14)
- Disclaimer „nejde o lekársku rady“ (FR-40)

## 6. Hosting

- **Vercel free tier** — splňuje požiadavku „použi niektorý vercel alebo github pages free hosting“, aplikácia je prístupná z môdu.
- URL: https://kaloricke-tabulky-frontend.vercel.app
- SPA fallback cez `public/_redirects` (Vercel) — všetky cesty smerujú na `index.html`.

## 7. Odchýlky od AGENTS.md

| Požiadavka | Skutočnosť | Odôvodnenie |
|------------|------------|-------------|
| Backend Java/Spring Boot | Mock TS API | Rýchly MVP frontend; backend sa doplní |
| Skutočné Claude AI | Mock analýza | Bez backend endpointu nie je možné volať Claude API z klienta (by sa раскryl kľúč) |
| Databáza PostgreSQL | In-memory pamäť | Mock backend; DB sa pridá so Spring Bootom |
| Testy JUnit / Vitest / Playwright | Neriešené v tejto fáze | Budú pridané pri implementácii backendu |
| `docker compose up` | Neriešené | Backend ešte nie je vytvorený |

## 8. Otvorené otázky (z AGENTS.md §11)

1. Kde pobeží backend: domáci server / VPS / AWS? — **rozhodnutie naozaj potrebné pred Fázou 1**
2. Prístup z verejného internetu alebo len Tailscale? — **Vercel verejný (HTTPS)**
3. Predvolené denné ciele — nastaví používateľ v Nastaveniach (FR-18)
4. Claude model — `claude-3-haiku` pre cena/presnosť (konfigurovateľné)
5. Pohlavie / dátum narodenia — zadá v Nastaveniach profil (FR-37)
6. Hodinky / Strava sync — FR-50, priorita sa určí neskôr

---
*Tento súbor sa aktualizuje po každej fáze implementácie.*