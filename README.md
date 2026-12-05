# Kalorické tabuľky — osobná foto-kalorická PWA

Osobná webová mobilná aplikácia (PWA) pre sledovanie príjmu kalorií pomocou fotky jedla. Vytvorená podľa zadania v `AGENTS.md`.

## 🚀 Live verzia (free hosting)

**https://kaloricke-tabulky-frontend.vercel.app**

Aplikácia je dostupná z módu bez toho, aby ste boli na lokálnej sieti (Vercel free tier, HTTPS, PWA inštalovateľná na plochu).

## 📁 Štruktúra repozitára

```
kaloricke-tabulky/                  # git repozitár
├── AGENTS.md                       # zadanie pre coding agenta
├── README.md                       # tento súbor
├── docs/
│   └── decisions.md                # rozhodnutia pri implementácii
└── kaloricke-tabulky-frontend/     # React + Vite + PWA frontend
    ├── public/                     # PWA ikony, _redirects (SPA fallback)
    ├── src/
    │   ├── main.tsx
    │   ├── index.css               # Tailwind CSS
    │   ├── App.tsx                 # routing + auth obal
    │   ├── types.ts                # TypeScript typy
    │   ├── context/AuthContext.tsx # jedničkový účet, prihlásenie
    │   ├── services/api.ts         # mock backend (nahraditeľný Spring Boot API)
    │   ├── components/             # Layout, Navbar, PortionChips, KcalProgress
    │   └── pages/                  # Login, Home, Analyze, Result, Diary, Weight, Settings, Export
    ├── vite.config.ts              # Vite + vite-plugin-pwa
    ├── tailwind.config.js
    └── package.json
```

## 🛠 Tech stack (Frontend)

| Vrstva | Voľba |
|--------|-------|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS, mobile-first |
| PWA | vite-plugin-pwa (manifest, service worker, offline cache) |
| Routing | React Router DOM |
| Nasadenie | Vercel (free, HTTPS, custom doména pripojiteľná) |
| Backend (mock) | `src/services/api.ts` — in-memory, nahraditeľný Spring Boot 3 + PostgreSQL |

## 📱 Funkcie (MVP podľa AGENTS.md)

- **Prihlásenie** — jeden účet (user@kaloricke.sk / Kaloricke2024!), HttpOnly cookie simulácia, 30 dňová relácia
- **Domov** — denný cieľ kcal, zostávajúce kcal/bielkoviny, progres, dnešné jedlá
- **Analýza fotky** — upload z kamery/galérie, mock AI odpoveď s nutrienti, rozsahom kcal, predpokladmi (FR-5…FR-10)
- **Úprava výsledku** — chipy porcie ½×…2×, pridanie/vymazanie položky, uloženie do denníka (FR-12…FR-15)
- **Denník** — história jedál po dňoch, úprava, mazanie (FR-19)
- **Váha** — zápis váhy, 7-dňový kĺzavý priemer, trend kg/týždeň (FR-28, FR-29)
- **Nastavenia** — profil, denné ciele, disclaimer „nejde o lekársku radu“ (FR-35, FR-40)
- **Export / vymazanie dát** — JSON export, trvalé vymazanie všetkých údajov (FR-34)
- **PWA** — inštalácia na plochu, service worker, offline cache (NFR-16, NFR-17)

## 🔐 Bezpečnosť

- Žiadne API kľúče v klientskom kóde (Claude API by sa volalo iba z backendu — NFR-2)
- Jediný účet, žiadna verejná registrácia (FR-1)
- Heslo v mock móde; v produkcii Argon2/bcrypt + HttpOnly Secure SameSite cookie (FR-2)
- PWA beží cez HTTPS (Vercel) (NFR-1)

## ⚙️ Lokálne spustenie

```bash
cd kaloricke-tabulky/kaloricke-tabulky-frontend
npm install
npm run dev          # http://localhost:5173
npm run build        # produkčná build do dist/
npm run preview      # prelíska buildu
```

## 📦 Nasadenie na Vercel

```bash
cd kaloricke-tabulky/kaloricke-tabulky-frontend
vercel login
vercel deploy --prod
```

Automatické nasadenie pri každom `git push` sa nastaví cez `vercel git connect`.

## 🔄 Ďalšie fázy (podľa AGENTS.md)

1. **Backend:** Java 21 + Spring Boot 3 + PostgreSQL + Flyway (náhrada `src/services/api.ts` za volania na `/api/*`)
2. **Skutočná AI analýza:** Claude Vision API volané iba z backendu (štruktúrovaný JSON výstup)
3. **Fáza 2-5:** snacky, aktivita, týždenný jedálniček, nákupný zoznam, kalibrácia

## 📄 Licencia

Osobné použitie.