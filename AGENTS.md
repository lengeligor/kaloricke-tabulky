# AGENTS.md – Kalorické tabuľky PRO (osobná foto-kalorická PWA)

> Tento súbor je zadanie pre coding agenta. Čítaj ho celý pred písaním kódu. Pri nejasnosti vyber jednoduchšie riešenie a zapíš rozhodnutie do `docs/decisions.md`.

## 1. Cieľ a kontext

Osobná webová mobilná appka (PWA) pre **jedného používateľa**. Používateľ odfotí jedlo, AI odhadne porcie a nutrienty, používateľ výsledok rýchlo skontroluje/upraví a uloží do denníka. Cieľom je **chudnutie cez kontrolu príjmu bez vážení jedla**.

Kľúčové problémy, ktoré appka rieši:
1. Používateľ **neznáša vážiť jedlo** a nechce robiť zdĺhavé manuálne zapisovanie → fotka je primárny vstup, korekcia max. 1–2 ťuknutia.
2. **Večerné maškrtenie** → appka vždy ukazuje, koľko zostáva z denného rozpočtu, a vie „skontrolovať snack pred zjedením“.

Nie je to zdravotnícka pomôcka. Údaje sú odhady (typická chyba ±20–30 %), UI to musí férovo komunikovať (rozsahy, úroveň istoty).

## 2. Rozsah

**V rozsahu (MVP):** prihlásenie jedného používateľa, profil a cieľ chudnutia (výpočet denných cieľov), fotka → analýza → úprava → uloženie, denný prehľad, rýchle pridanie, uložené jedlá, váha + trend, PWA inštalácia.
**V rozsahu (po MVP):** záznam pohybovej aktivity (aj kcal z hodiniek), týždenný jedálniček generovaný každú sobotu a spoločný nákupný zoznam pre domácnosť (používateľ + manželka).
**Mimo rozsahu (neskôr):** viac používateľských účtov (manželka účet nemá, je len člen domácnosti v nastaveniach), sociálne funkcie, natívne appky, priama integrácia Apple Health / Health Connect, objednávanie z e-shopov.

## 3. Odporúčaný tech stack

Používateľ ovláda Java/Spring Boot, PostgreSQL, Docker, AWS a má webové skúsenosti.

| Vrstva | Voľba |
|---|---|
| Frontend | React + TypeScript + Vite, PWA (`vite-plugin-pwa`), Tailwind, mobile-first |
| Backend | Java 21 + Spring Boot 3 (Web, Security, Validation, Data JPA), Flyway |
| DB | PostgreSQL |
| Úložisko fotiek | Lokálny disk / S3-kompatibilné úložisko (za rozhraním `PhotoStorage`) |
| AI | Claude API (vision) volané **iba z backendu**, štruktúrovaný výstup (tool use / JSON schema) |
| Nasadenie | Docker Compose; HTTPS cez Caddy, alebo privátny prístup cez Tailscale |
| Testy | JUnit 5 + Testcontainers, Vitest, Playwright (smoke test hlavného flow) |

Agent môže stack zmeniť len s odôvodnením v `docs/decisions.md`.

## 4. Funkčné požiadavky

Priorita: **M** = must (MVP), **S** = should, **C** = could.

### 4.1 Autentifikácia a prístup
- **FR-1 (M)** Appka je prístupná iba po prihlásení. Existuje práve jeden účet, vytvorený seedom z env premenných pri prvom štarte. **Žiadna verejná registrácia.**
- **FR-2 (M)** Prihlásenie heslom (Argon2/bcrypt), relácia cez `HttpOnly; Secure; SameSite=Strict` cookie. Dlhá platnosť relácie (30 dní), aby sa používateľ nemusel stále prihlasovať.
- **FR-3 (S)** Prihlásenie cez passkey (WebAuthn) / biometriku telefónu.
- **FR-4 (M)** Rate limiting a lockout na prihlásení.

### 4.2 Fotka → analýza (jadro appky)
- **FR-5 (M)** Hlavná obrazovka má veľké tlačidlo „Odfotiť jedlo“ (kamera cez `<input type="file" accept="image/*" capture="environment">`) a možnosť vybrať z galérie.
- **FR-6 (M)** Klient pred odoslaním zmenší fotku (max ~1280 px dlhšia strana, JPEG ~80 %) a odstráni EXIF/GPS.
- **FR-7 (M)** Backend pošle fotku modelu a dostane **štruktúrovaný JSON**: zoznam položiek (`name`, `estimated_grams`, `kcal`, `protein_g`, `carbs_g`, `fat_g`, `fiber_g`, `confidence` 0–1), súčet, a `assumptions` (napr. „olej na panvici odhadnutý na 1 PL“).
- **FR-8 (M)** Model odhaduje porcie z vizuálnych referencií (tanier, príbor, ruka, obal) a **uvádza rozsah** (min–max kcal), nielen jedno číslo.
- **FR-9 (M)** Voliteľná textová poznámka k fotke („s olejom“, „bez cukru“, „polovicu som nezjedol“), ktorá ide do analýzy.
- **FR-10 (M)** Počas analýzy sa zobrazuje stav načítania; pri chybe/timeout je jasná hláška a tlačidlo „Skúsiť znova“. Fotka sa nestratí.
- **FR-11 (S)** Pri nízkej istote položky appka zvýrazní a ponúkne rýchlu otázku (napr. „Bola to plnotučná alebo odtučnená jogurt?“).

### 4.3 Kontrola a úprava výsledku (bez vážiť)
- **FR-12 (M)** Obrazovka výsledku zobrazuje položky s kcal a makrami; každú možno **zmazať, premenovať, pridať**.
- **FR-13 (M)** Korekcia porcie jedným ťuknutím: chipy `½×`, `¾×`, `1×`, `1,5×`, `2×` a posuvník – prepočíta kcal a makrá proporčne. Žiadne zadávanie gramov nie je povinné.
- **FR-14 (M)** Pridanie položky, ktorú AI nevidela (omáčka, nápoj): textové pole → AI/DB odhad.
- **FR-15 (M)** Tlačidlo „Uložiť do denníka“ s výberom typu (raňajky/obed/večera/snack; predvolene podľa času) a času (predvolene teraz, upraviteľné).
- **FR-16 (S)** Uchovávanie pôvodného AI odhadu aj finálnej používateľovej verzie (na neskoršiu kalibráciu).

### 4.4 Denný prehľad a ciele
- **FR-17 (M)** Domovská obrazovka: **zostávajúce kcal na dnes** (veľké číslo), progres kcal, bielkoviny, sacharidy, tuky, a zoznam dnešných jedál s fotkami.
- **FR-18 (M)** Denné ciele: kcal, bielkoviny (g), voliteľne sacharidy a tuky. Predvolene sa **vypočítajú z profilu a cieľa chudnutia** (FR-37 až FR-40), no používateľ ich môže kedykoľvek ručne prepísať.
- **FR-19 (M)** Prehľad histórie po dňoch (zoznam + detail dňa), úprava a mazanie záznamov.
- **FR-20 (S)** Týždenný prehľad: priemerné kcal, bielkoviny, počet dní v cieli, graf.

### 4.5 Večerné snacky (špecifický problém)
- **FR-21 (M)** **Režim „Skontrolovať pred zjedením“**: fotka snacku sa analyzuje, ale **nezapíše sa**, kým používateľ nepotvrdí. Zobrazí, koľko kcal by zostalo po snacku a koľko bielkovín by ešte chýbalo.
- **FR-22 (M)** Rýchle pridanie bez fotky: „Uložené jedlá“ a „Naposledy jedené“ (1 ťuknutie).
- **FR-23 (S)** Voliteľná večerná push notifikácia (čas nastaviteľný) so zhrnutím „zostáva X kcal, chýba Y g bielkovín“, nie moralizujúca.
- **FR-24 (S)** Návrhy „čo sa zmestí do zvyšku“ z uložených jedál (podľa zostávajúcich kcal/bielkovín).
- **FR-25 (C)** Označenie jedla ako „snack po 20:00“ a týždenná štatistika, koľko kcal pripadá na neskoré snacky.

### 4.6 Uložené jedlá a opakovanie
- **FR-26 (M)** Ľubovoľný záznam možno uložiť ako „Uložené jedlo“ (názov, nutrienty, fotka) a znova pridať jedným ťuknutím s úpravou porcie.
- **FR-27 (S)** Detekcia opakovaných jedál: ak je nová fotka veľmi podobná uloženému jedlu, ponúkni ho namiesto novej analýzy (šetrí čas aj API náklady).

### 4.7 Váha a trend
- **FR-28 (M)** Zápis váhy (dátum + kg), graf s 7-dňovým kĺzavým priemerom.
- **FR-29 (S)** Odhad tempa chudnutia (kg/týždeň) z trendu; upozornenie, ak je tempo extrémne rýchle.
- **FR-30 (C)** Návrh úpravy kalórií podľa trendu váhy (iba návrh, nikdy automatická zmena).

### 4.8 Presnosť a kalibrácia
- **FR-31 (S)** Voliteľné overenie nutrientov cez nutričnú databázu (Open Food Facts / USDA FoodData Central) pre rozpoznané položky.
- **FR-32 (C)** Skenovanie čiarového kódu balených potravín (Open Food Facts) – presné hodnoty namiesto odhadu.
- **FR-33 (C)** Z histórie úprav počítať systematické skreslenie AI (napr. „podceňuje oleje o ~X %“) a pridať ho ako koeficient do promptu.

### 4.9 Dáta a nastavenia
- **FR-34 (M)** Export všetkých dát (CSV/JSON) a zmazanie všetkých dát vrátane fotiek.
- **FR-35 (M)** Nastavenia: ciele, jednotky, časová zóna (Europe/Bratislava), notifikácie, kvalita ukladaných fotiek.
- **FR-36 (S)** Tmavý režim podľa systému.

### 4.10 Profil, životný štýl a cieľ chudnutia
- **FR-37 (M)** Profil: pohlavie, dátum narodenia, výška (cm), aktuálna váha (viazaná na zápisy váhy, FR-28) a **úroveň bežnej dennej aktivity mimo tréningov**. Predvolené: „sedavé zamestnanie (programátor)“ = faktor 1,2; upraviteľné.
- **FR-38 (M)** Cieľ: štartovacia váha, cieľová váha a buď cieľový dátum, alebo týždenné tempo (kg/týždeň). Appka prepočíta druhú hodnotu. Cieľ je kedykoľvek editovateľný; zmena vytvorí novú verziu (história cieľov).
- **FR-39 (M)** Výpočet denných cieľov: BMR (Mifflin–St Jeor) × faktor bežnej aktivity = TDEE; denný cieľ kcal = TDEE − denný deficit (deficit = tempo × 7 700 kcal / 7). Bielkoviny predvolene 1,6–2,0 g/kg, tuky ~25–30 % kcal, sacharidy zvyšok (všetko nastaviteľné). UI má obrazovku „Ako sa to počíta“ so vzorcami a vstupmi.
- **FR-40 (M)** Bezpečnostné limity: predvolené tempo 0,5 kg/týždeň, maximum ~1 % telesnej váhy/týždeň; denný cieľ nesmie klesnúť pod BMR (appka v tom prípade upozorní a navrhne predĺženie termínu). Pri BMI < 18,5 appka chudnutie neponúka. Zobrazený disclaimer „nejde o lekársku radu“.
- **FR-41 (S)** Týždenný rozpočet: voliteľný režim, v ktorom sa kcal sledujú za týždeň (nad/pod dennú hranicu sa prenáša), vhodný pre tréningové vs. pokojové dni.
- **FR-42 (S)** Týždenná kontrola (v nedeľu): porovná skutočný trend váhy (7-dňový priemer) s plánom a **navrhne** úpravu cieľa; zmena sa deje len po potvrdení.
- **FR-43 (S)** Prognóza: graf plánovanej vs. skutočnej váhy a odhad dátumu dosiahnutia cieľa.
- **FR-43a (C)** Adaptívny TDEE: z priemerného príjmu a trendu váhy za 3–4 týždne spätne odhadnúť reálnu spotrebu a ponúknuť korekciu.

### 4.11 Pohybová aktivita
- **FR-44 (M)** Ručný zápis aktivity: typ (chôdza, beh, bicykel, domáce cvičenie s vlastnou váhou, iné), dátum a čas, trvanie; voliteľne priemerná/max tepová frekvencia, vzdialenosť, kroky a **kalórie z hodiniek**.
- **FR-45 (M)** Zápis denných krokov (počet za deň).
- **FR-46 (M)** Ak chýbajú kcal z hodiniek, appka odhadne spotrebu cez MET × váha × trvanie (tabuľka MET podľa typu a intenzity; pri zadanej TF sa intenzita spresní).
- **FR-47 (M)** Pravidlo započítania do rozpočtu (aby sa aktivita nerátala dvojmo): faktor bežnej aktivity (FR-37) už zahŕňa základný pohyb počas dňa, preto sa do rozpočtu pridajú **iba čisté aktívne kcal** (kcal hodiniek − pokojová spotreba za dobu aktivity) × koeficient „započítať X %“ (predvolene 50 %, 0–100 % nastaviteľné, lebo hodinky bežne nadhodnocujú). Kroky sa započítajú len nad nastaviteľný prah (predvolene 6 000/deň) odhadom kcal/krok úmerným váhe.
- **FR-48 (M)** Prehľad dňa: `zostáva = základný cieľ + započítaná aktivita − príjem`. Pri aktivite appka ukáže, ako sa číslo vypočítalo.
- **FR-49 (S)** Plán tréningov: používateľ určí dni (štandardne 3 tréningy týždenne a typ), appka pripomenie a eviduje splnené/nesplnené. Plán tréningových dní využíva aj plánovač jedálnička (FR-54).
- **FR-50 (S)** Import aktivít zo **Stravy** (OAuth, server-side): chôdza, beh, bicykel vrátane kcal a TF, deduplikácia voči ručným záznamom. PWA nemá priamy prístup do Apple Health / Health Connect, preto cesta z hodiniek vedie cez Stravu alebo ručný zápis.
- **FR-51 (C)** Import súborov FIT/GPX/CSV z hodiniek.
- **FR-52 (C)** Týždenný prehľad aktivity: počet tréningov, minúty, priemer krokov.

### 4.12 Týždenný jedálniček a nákupný zoznam (domácnosť)
- **FR-53 (M)** Domácnosť má 2 členov: používateľ (diéta, ciele z profilu) a manželka (**bez diéty**). O manželke sa ukladá minimum: meno/prezývka, **násobok porcie** (predvolene 1,0), prípadne zoznam potravín, ktoré nejedáva. Žiadne zdravotné údaje.
- **FR-54 (M)** Generovanie jedálnička na týždeň (po–ne) podľa dennej kcal a bielkovinového cieľa používateľa, s ohľadom na tréningové dni (FR-49). Jedlá sú **spoločné pre domácnosť**: jedno jedlo, dve porcie. Porcia používateľa sa škáluje na jeho ciele, porcia manželky podľa jej násobku.
- **FR-55 (M)** Jedálniček sa **automaticky vygeneruje každú sobotu** (predvolene ráno, čas nastaviteľný) na nasledujúci týždeň a príde push notifikácia. Možno ho vygenerovať aj ručne.
- **FR-56 (M)** Preferencie: obľúbené, neobľúbené a vylúčené potraviny, počet jedál denne (raňajky/obed/večera/snack), maximálny čas varenia vo všední deň a cez víkend, ochota varať dávky vopred (meal prep). Používateľ rád varí, preto sú povolené aj zložitejšie recepty cez víkend.
- **FR-57 (M)** Úprava plánu: výmena jedla, zamknutie jedla, preskočenie jedla/dňa („jeme vonku“), regenerácia jedného jedla bez prepočtu celého týždňa.
- **FR-58 (M)** Nutrienty jedálnička počíta **backend** z tabuľky ingrediencií (nie ľubovoľné čísla z LLM). Denný súčet musí byť v tolerancii ±5 % cieľa kcal a bielkovín používateľa.
- **FR-59 (M)** **Nákupný zoznam na týždeň pre oboch**: agregácia ingrediencií všetkých plánovaných jedál vrátane oboch porcií, zlúčené duplicity so spočítanými množstvami, zoskupenie podľa oddelení obchodu (zelenina, mäso, mliečne, pečivo, trvanlivé, mrazené…), metrické jednotky, zaokrúhlenie na bežné balenia.
- **FR-60 (M)** Zásoby: zoznam vecí, ktoré sú doma vždy (soľ, olej, korenie…), sa do nákupu nedávajú; používateľ môže položky odškrtnúť/odstrániť, pridať vlastné a nastaviť „už mám doma“.
- **FR-61 (M)** Používanie v obchode: odškrtávanie položiek, funguje **offline**, zdieľanie zoznamu manželke ako text (Web Share API / kopírovanie).
- **FR-62 (S)** „Zjedol som podľa plánu“: jedným ťuknutím zapíše plánované jedlo do denníka s jeho nutrientmi a úpravou porcie (FR-13).
- **FR-63 (S)** Pri fotke jedla appka ponúkne zhodu s dnešným plánovaným jedlom namiesto novej analýzy.
- **FR-64 (S)** Jedlá s viacerými porciami (meal prep/zvyšky) sa varia raz a nákup sa nenásobí.
- **FR-65 (S)** Voliteľný týždenný rozpočet na nákup (€) s odhadom ceny zoznamu.
- **FR-66 (C)** Hodnotenie jedál (palec hore/dole) ovplyvňuje budúce plány; plánovač sa vyhýba prílišnému opakovaniu.
- **FR-67 (C)** Vlastné recepty a import receptu z URL.

## 5. Nefunkčné požiadavky

### 5.1 Bezpečnosť a súkromie
- **NFR-1** Všetko cez HTTPS (HSTS). Preferovaný model: privátny prístup cez Tailscale alebo verejná doména s Caddy + prísna autentifikácia.
- **NFR-2** API kľúč k Claude je **iba na backende** (env/secret store), nikdy v klientskom kóde ani v logoch.
- **NFR-3** Fotky a dáta sú dostupné iba po autentifikácii; URL fotiek sú neuhádnuteľné a chránené (podpísané URL alebo overenie cookie).
- **NFR-4** Ochrana proti OWASP Top 10: CSRF, XSS (CSP hlavičky), validácia vstupov, limity veľkosti a typu súboru (max ~10 MB, len JPEG/PNG/WebP/HEIC), kontrola magic bytes.
- **NFR-5** Secrets nie sú v repozitári; `.env.example` áno. Závislosti sa skenujú (Dependabot / `npm audit` / OWASP dependency-check).
- **NFR-6** Žiadna analytika tretích strán, žiadne trackery. Používateľ vlastní dáta.
- **NFR-7** Šifrované zálohy databázy aj fotiek.

### 5.2 Výkon
- **NFR-8** Analýza fotky end-to-end typicky **< 10 s** (cieľ p95 < 15 s). Upload < 2 s na 4G vďaka zmenšeniu na klientovi.
- **NFR-9** Domovská obrazovka sa vykreslí **< 1 s** po otvorení (cache, skeleton, optimistické UI).
- **NFR-10** Lighthouse PWA/Performance na mobile ≥ 90.

### 5.3 Použiteľnosť (najdôležitejšie pre adopciu)
- **NFR-11** Od otvorenia appky po uložené jedlo **≤ 3 ťuknutia** v bežnom prípade (fotka → potvrdiť → uložiť).
- **NFR-12** Mobile-first, ovládanie jednou rukou, veľké tap targety (≥ 44 px), tlačidlo fotky v dosahu palca.
- **NFR-13** Jazyk UI: slovenčina (i18n pripravené, texty v samostatných súboroch).
- **NFR-14** Tón textov nehodnotí a nemoralizuje (žiadne „zlyhal si“, žiadne červené „zakázané“ upozornenia). Chudnutie je podporované, nie trestané.
- **NFR-15** Dostupnosť: kontrast WCAG AA, popisky pre čítačky, nie len farbou kódované stavy.

### 5.4 PWA a offline
- **NFR-16** Inštalovateľná na plochu (manifest, ikony, standalone režim), funguje na iOS Safari (16.4+) aj Android Chrome.
- **NFR-17** Shell appky je cacheovaný (service worker); denník je čitateľný offline.
- **NFR-18** Fotku urobenú offline možno zaradiť do fronty a analyzovať po pripojení (IndexedDB).
- **NFR-19** Push notifikácie cez Web Push (VAPID); funkčné po inštalácii na plochu.

### 5.5 Spoľahlivosť a údržba
- **NFR-20** Idempotentné ukladanie záznamov (nepodvojiť jedlo pri opakovanom ťuknutí / slabom signáli).
- **NFR-21** Pri zlyhaní AI sa fotka a poznámka uložia a používateľ môže jedlo dopísať ručne.
- **NFR-22** Denné automatické zálohy, overený postup obnovy (README).
- **NFR-23** Schéma DB cez Flyway migrácie, reprodukovateľné lokálne `docker compose up`.
- **NFR-24** Štruktúrované logy (bez osobných údajov a bez obsahu fotiek), healthcheck endpoint, základné metriky (čas analýzy, chybovosť AI).
- **NFR-25** Pokrytie testami: unit na prepočty nutrientov a cieľov, integračné na API, 1 end-to-end smoke test hlavného flow.

### 5.6 Náklady
- **NFR-26** Mesačný cieľ nákladov na AI: nastaviteľný limit (napr. 5–10 €) s tvrdým stropom v backende a upozornením pri 80 %.
- **NFR-27** Šetrenie: zmenšené fotky, cache výsledkov podľa hash fotky, využitie uložených jedál (FR-27), použitie lacnejšieho modelu na jednoduché prípady.
- **NFR-28** Hosting s nízkou prevádzkovou cenou (jeden malý VPS / domáci server / malá inštancia).

### 5.7 Správnosť výpočtov, plánovač a integrácie
- **NFR-29** Vzorce (BMR, TDEE, deficit, MET, započítanie aktivity) sú čisté, unit-testované funkcie s referenčnými hodnotami; vstupy a výsledok sú viditeľné v UI.
- **NFR-30** Zdravotná bezpečnosť: limity z FR-40 sú vynútené na backende, nielen v UI. Extrémne ciele sa nezobrazujú bez varovania.
- **NFR-31** Súkromie domácnosti: o manželke sa ukladá len meno, násobok porcie a nepreferované potraviny. Export a zmazanie dát (FR-34) ich zahŕňajú.
- **NFR-32** Generovanie jedálnička beží asynchrónne (job), nesmie blokovať UI, cieľ do 60 s na týždeň. Pri zlyhaní zostáva predchádzajúci plán a používateľ vidí chybu s možnosťou zopakovať. Sobotný scheduler je idempotentný (plán na týždeň vznikne najviac raz) a rešpektuje časovú zónu Europe/Bratislava vrátane zmeny času.
- **NFR-33** Generovanie plánu je v rámci mesačného limitu nákladov (NFR-26): jedno plánovacie volanie na týždeň, cache ingrediencií, regenerácia len dotknutých jedál.
- **NFR-34** Nákupný zoznam je čitateľný a upraviteľný offline, zmeny sa po pripojení synchronizujú bez straty (posledné ťuknutie vyhráva na úrovni položky).
- **NFR-35** Integrácia so Stravou: tokeny šifrované v DB, minimálne OAuth scope, možnosť odpojiť, zlyhanie synchronizácie nesmie zablokovať appku.

## 6. Architektúra (stručne)

```
[PWA klient] --HTTPS--> [Spring Boot API] --> [PostgreSQL]
                              |--> [PhotoStorage: disk/S3]
                              |--> [Claude Vision API]
                              |--> [Open Food Facts / USDA] (voliteľné)
                              |--> [Web Push]
```

Balíky backendu: `auth`, `meal`, `analysis` (AI klient + prompt + validácia výstupu), `nutrition` (prepočty, ciele), `weight`, `photo`, `notification`, `settings`, `profile` + `goal` (výpočet cieľov), `activity`, `integration` (Strava), `household`, `planner` (jedálniček), `shopping`.

### Dátový model (návrh)
- `app_user(id, email, password_hash, created_at)`
- `daily_target(id, user_id, valid_from, kcal, protein_g, carbs_g, fat_g)`
- `meal(id, user_id, eaten_at, meal_type, photo_id, note, ai_estimate_json, total_kcal, total_protein_g, total_carbs_g, total_fat_g, total_fiber_g, status[DRAFT|CONFIRMED], created_at)`
- `meal_item(id, meal_id, name, grams, kcal, protein_g, carbs_g, fat_g, fiber_g, confidence, source[AI|USER|DB|SAVED])`
- `saved_meal(id, user_id, name, photo_id, items_json, use_count, last_used_at)`
- `photo(id, user_id, storage_key, sha256, width, height, created_at)`
- `weight_entry(id, user_id, measured_on, kg)`
- `push_subscription(id, user_id, endpoint, keys_json)`
- `ai_usage(id, user_id, ts, tokens_in, tokens_out, cost_estimate)`
- `user_profile(user_id, sex, birth_date, height_cm, base_activity_factor, activity_credit_pct, steps_threshold)`
- `goal(id, user_id, start_weight_kg, target_weight_kg, target_date, weekly_rate_kg, active, created_at)`
- `activity(id, user_id, type, started_at, duration_min, distance_km, avg_hr, max_hr, steps, watch_kcal, estimated_kcal, counted_kcal, source[MANUAL|STRAVA], external_id)`
- `daily_steps(user_id, date, steps)`
- `training_schedule(user_id, weekday, type)`
- `household_member(id, user_id, name, is_primary, portion_factor, excluded_foods)`
- `food_preference(user_id, food, kind[LIKE|DISLIKE|EXCLUDE])`
- `ingredient(id, name, kcal_100g, protein_100g, carbs_100g, fat_100g, fiber_100g, store_section, pack_size, source)`
- `recipe(id, name, servings, prep_min, instructions, tags)`, `recipe_ingredient(recipe_id, ingredient_id, grams)`
- `meal_plan(id, user_id, week_start, status[GENERATING|READY|FAILED], generated_at, model_version, prompt_version)`
- `meal_plan_entry(id, plan_id, date, slot, recipe_id, portion_user, portion_partner, locked, skipped, logged_meal_id)`
- `shopping_list(id, plan_id)`, `shopping_item(id, list_id, ingredient_id, name, qty, unit, section, checked, is_custom)`
- `pantry_item(user_id, ingredient_id, always_have)`
- `integration_token(user_id, provider, encrypted_tokens, scope)`

### API (návrh)
- `POST /api/auth/login`, `POST /api/auth/logout`
- `POST /api/meals/analyze` (multipart: fotka + note + `dryRun`) → draft s položkami
- `POST /api/meals` / `PUT /api/meals/{id}` / `DELETE /api/meals/{id}`
- `GET /api/days/{date}` – prehľad dňa (súčty, zostatok, jedlá)
- `GET /api/days?from=&to=` – história a týždenné štatistiky
- `GET|POST|DELETE /api/saved-meals`
- `GET|POST /api/weight`
- `GET|PUT /api/settings`, `GET /api/export`, `DELETE /api/data`
- `GET|PUT /api/profile`, `GET|PUT /api/goal`, `GET /api/targets/preview` (výpočet cieľov bez uloženia)
- `GET|POST|PUT|DELETE /api/activities`, `PUT /api/steps/{date}`, `GET|PUT /api/training-schedule`
- `POST /api/integrations/strava/connect`, `POST /api/integrations/strava/sync`, `DELETE /api/integrations/strava`
- `GET|PUT /api/household`, `GET|PUT /api/food-preferences`, `GET|PUT /api/pantry`
- `POST /api/meal-plans/generate`, `GET /api/meal-plans/{weekStart}`
- `PUT /api/meal-plans/entries/{id}` (výmena, zamknutie, preskočenie), `POST /api/meal-plans/entries/{id}/regenerate`, `POST /api/meal-plans/entries/{id}/eat`
- `GET /api/shopping-lists/{weekStart}`, `GET /api/shopping-lists/{weekStart}/text`, `POST /api/shopping-items`, `PATCH /api/shopping-items/{id}`

## 7. Zásady AI analýzy (prompt a validácia)

- Systémový prompt: si nutričný analytik; odhaduj porcie z vizuálnych referencií; vždy vráť rozsah a istotu; skryté kalórie (oleje, omáčky, maslo, cukor v nápojoch) explicitne odhadni a uveď v `assumptions`; ak fotka nie je jedlo alebo je nečitateľná, vráť chybový stav a nič si nevymýšľaj.
- Výstup vynucuj cez tool use / JSON schema. Backend **validuje**: nezáporné hodnoty, `kcal ≈ 4·P + 4·C + 9·F` v toleranci ~15 %, rozumné maximá na položku. Pri nesúlade vyžiadaj opravu alebo označ nízku istotu.
- Konzervatívne vs. optimistické odhady: pri nejasnosti radšej **mierne nadhodnoť** kalórie (cieľom je chudnutie).
- Model verzie a prompt verzie ukladaj pri každom odhade (reprodukovateľnosť).
- Názov modelu drž v konfigurácii, nie v kóde.

### 7.1 Zásady AI pre plánovač jedálnička

- Generovanie prebieha v dvoch krokoch: (1) kostra týždňa (jedlá po dňoch podľa tréningových dní, preferencií a času varenia), (2) detail receptov so zoznamom ingrediencií **v gramoch** (štruktúrovaný výstup).
- Makrá a kcal **počíta backend** z tabuľky `ingredient`. Chýbajúce ingrediencie doplní AI/DB (hodnoty na 100 g) a výsledok sa cacheuje. Odhady AI na úrovni celého jedla sa nepoužívajú ako zdroj pravdy.
- Backend škáluje porcie používateľa tak, aby denný súčet sedel na cieľ (±5 % kcal a bielkovín). Ak nesedí, vyžiada úpravu len dotknutých jedál.
- Porcia manželky = násobok z `household_member`, bez cieľov na kalórie a bez diétnych obmedzení okrem jej vylúčených potravín.
- Nákupný zoznam vzniká deterministicky z plánu (nie z LLM): súčet gramov podľa ingrediencie pre obe porcie, odpočet zásob, zaokrúhlenie na balenia.
- Jedlá preferuj bežne dostupné v slovenských obchodoch; používateľ rád varí, preto sú vítané aj víkendové recepty a príprava dávok.

## 8. Fázy implementácie

1. **Fáza 0 – kostra:** repo, Docker Compose, Spring Boot + Postgres + Flyway, React PWA shell, prihlásenie jedného používateľa, CI.
2. **Fáza 1 – jadro (MVP):** profil, cieľ a výpočet denných cieľov (FR-37 až FR-40), fotka → analýza → úprava → uloženie (FR-5…FR-15), denný prehľad (FR-17…FR-19), zápis váhy (FR-28), export dát (FR-34). Hotové keď: nastavím profil a cieľ, odfotím jedlo a uložím ho za ≤ 3 ťuknutia.
3. **Fáza 2 – snacky a aktivita:** režim „skontrolovať pred zjedením“ a rýchle pridanie (FR-21…FR-24, FR-26), aktivita a kroky (FR-44…FR-49), plán tréningov, offline a push (NFR-17…NFR-19), týždenná kontrola váhy (FR-42).
4. **Fáza 3 – jedálniček a nákup:** domácnosť (FR-53), preferencie (FR-56), tabuľka ingrediencií, generovanie plánu (FR-54, FR-55), úprava plánu (FR-57), nákupný zoznam vrátane offline a zdieľania (FR-59…FR-61), „zjedol som podľa plánu“ (FR-62).
5. **Fáza 4 – presnosť a komfort:** import zo Stravy (FR-50), FR-11, FR-27, FR-29, FR-31, FR-32, FR-3 (passkey), FR-20, FR-63…FR-65, prognóza (FR-43).
6. **Fáza 5 – kalibrácia:** FR-33, FR-25, FR-30, FR-43a, FR-66, FR-67.

## 9. Akceptačné kritériá MVP

- [ ] Bez prihlásenia nie je dostupný žiadny endpoint ani fotka (overené testom).
- [ ] Z fotky jedla vznikne draft s položkami, rozsahom kcal a makrami do 15 s.
- [ ] Porciu možno upraviť chipom `½×…2×` bez zadávania gramov a súčty sa prepočítajú.
- [ ] Domovská obrazovka ukazuje zostávajúce kcal a bielkoviny za dnes.
- [ ] Režim „skontrolovať pred zjedením“ nič nezapíše bez potvrdenia.
- [ ] Appka sa dá nainštalovať na plochu iPhonu/Androidu a funguje v standalone režime.
- [ ] API kľúč sa nenachádza v klientskom bundle ani v logoch.
- [ ] Export dát a zmazanie dát fungujú.
- [ ] `docker compose up` postaví celé prostredie lokálne z README.

Rozšírenia (profil, aktivita, jedálniček):
- [ ] Po zadaní pohlavia, veku, výšky, váhy a cieľa (cieľová váha + termín alebo tempo) appka vypočíta denné ciele a ukáže vzorec; limity z FR-40 sú vynútené aj na backende (test).
- [ ] Aktivita zadaná s kcal z hodiniek aj bez nich sa správne zaráta podľa FR-47 (unit testy na vzorcoch, bez dvojitého započítania).
- [ ] Každú sobotu vznikne (raz) jedálniček na nasledujúci týždeň a príde notifikácia; denné súčty sedia na ciele používateľa v tolerancii ±5 %.
- [ ] Nákupný zoznam obsahuje súčet ingrediencií pre **obe** porcie (používateľa aj manželky), bez zásob „vždy doma“, a funguje offline.
- [ ] Výmena jedla v pláne prepočíta len dotknutý deň a nákupný zoznam.
- [ ] O manželke sa neukladajú zdravotné údaje (kontrola schémy a exportu).

## 10. Pravidlá pre agenta

- Pracuj po malých krokoch, každý krok = malý commit s popisom; po každej fáze spusti testy a krátko zhrň stav.
- Najprv napíš tenký end-to-end vertikálny rez (fotka → AI → uložiť → zobraziť), až potom pridávaj funkcie.
- Nepridávaj funkcie mimo tohto dokumentu bez opýtania. Radšej jednoduché riešenie ako zložitá abstrakcia.
- Nikdy necommituj secrets, reálne fotky ani dump databázy.
- AI volania v testoch mockuj; pre manuálne testovanie pridaj `FAKE_AI=true` režim s ukážkovou odpoveďou.
- Dokumentuj: `README.md` (spustenie, env premenné, zálohy, nasadenie), `docs/decisions.md` (rozhodnutia).
- Ak niečo v zadaní protirečí bezpečnosti alebo súkromiu, vyhraj bezpečnosť a daj vedieť.

## 11. Otvorené otázky (agent sa opýta pred Fázou 0)

1. Kde to pobeží: domáci server / Raspberry Pi, VPS alebo AWS?
2. Prístup z verejného internetu, alebo len cez Tailscale/VPN?
3. Predvolené denné ciele (kcal, bielkoviny) – nastaví používateľ pri prvom spustení.
4. Ktorý Claude model použiť pre rovnováhu cena/presnosť (konfigurovateľné).
5. Pohlavie a dátum narodenia používateľa (potrebné pre výpočet BMR) – zadá sa pri prvom spustení.
6. Ktoré hodinky používa a synchronizujú sa so Stravou (určí prioritu FR-50)?
7. Koľko jedál denne má plán obsahovať a ktoré obedy sú v pracovné dni doma/v práci (meal prep)?
8. Aké sú porcie manželky oproti „štandardnej“ (násobok) a aké potraviny nejedáva?
9. V ktorých obchodoch sa nakupuje (členenie oddelení) a je potrebný rozpočet na týždeň?
