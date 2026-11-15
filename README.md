# Zdravý nákup

Hra k projektu **Cholesterol pod kontrolou** (septima, Gymnázium Karola Štúra, Modra)
— Jakub Majda a Jozef Steinhübl.

Tímy nakupujú 8 predmetov z obchodu so 98 položkami (potraviny, nápoje,
životný štýl, Tatratea) a svoj nákup obhajujú pred „výživovým súdom".
Body predmetov sú skryté, odhalia sa až pri pokladni.
Skóre: 50 + súčet bodov × 0,625, najlepší možný nákup je 94/100.

Všetko beží v **jednom Cloudflare Workeri**: statická hra aj AI backend
(Workers Static Assets — Pages sú od apríla 2025 zmrazené, toto je
odporúčaná cesta).

## Štruktúra

- `public/` — statická hra (`index.html`, žiadny build). Servíruje ju
  Cloudflare edge priamo, bez spustenia Workera.
- `src/worker.js` — Worker: API `POST /api/verdict` (AI prehľad obhajoby
  cez Gemini gemini-2.5-flash-lite), všetko ostatné presmeruje na statiku.
  Hra volá relatívnu adresu `/api/verdict`, takže po deployi funguje AI
  prehľad bez akéhokoľvek nastavovania. Kľúč je len ako Worker secret,
  nikdy v klientovi. Bez backendu hra funguje s lokálnym prehľadom.
- `docs/` — prehľad všetkých 98 predmetov s bodmi + príručka pre
  učiteľa (PDF + Typst zdroj).
- `wrangler.toml` — meno Workera `zdravy-nakup`, `[assets]` na `./public`.

## Deploy (jeden príkaz, jeden Worker)

```sh
npm install
npx wrangler login
npx wrangler secret put GEMINI_API_KEY   # kľúč z Google AI Studio
npx wrangler deploy
```

Po deployi hra beží na `https://zdravy-nakup.<tvoj-subdomain>.workers.dev`
a API na tej istej doméne na `/api/verdict`.

Lokálny vývoj: `npx wrangler dev` (hra aj API naraz).

## Prebudovanie PDF

Typst 0.15.1:

```sh
typst compile docs/zdravy-nakup-prehlad-predmetov.typ
```
