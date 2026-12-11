# Zdravý nákup (Healthy Shopping)

An educational browser game for the **Cholesterol pod kontrolou** project, created for septima students at Gymnázium Karola Štúra in Modra. The student-facing game and educational materials are in Slovak.

**Live game:** [zdravy-nakup.student.gksm.sk](https://zdravy-nakup.student.gksm.sk)

## How the game works

Teams browse **98 items** across four categories: food, drinks, lifestyle, and Tatratea. Each team:

1. Selects exactly **8 items**. Item effects remain hidden while shopping.
2. Reveals each item's points and explanation at checkout.
3. Writes a short defense of the basket for the "nutrition court".
4. Receives a score, a result tier, and either an AI-generated or local verdict.

The score is calculated as `50 + sum(item points) × 0.625`, rounded and clamped to `0…100`. The best documented basket scores **94/100**.

The AI verdict is optional. If the endpoint is unavailable, misconfigured, times out, or returns an invalid response, the game automatically generates a local verdict from the basket instead.

## Technology

- Vanilla JavaScript with native browser ES modules
- Modular CSS with no preprocessor
- Cloudflare Workers and static assets
- Google Gemini through a server-side-only API key
- Node.js built-in test runner
- Wrangler for local development and deployment

There is no frontend framework, compilation, bundling, or runtime package dependency.

## Project structure

```text
public/
├── index.html                  # HTML shell
├── assets/styles/              # Tokens, base, layout, components, screens
└── js/
    ├── main.js                 # Browser entry point
    ├── app.js                  # State ownership and screen transitions
    ├── config.js               # Shared constants
    ├── data/                   # Categories, item catalog, result tiers
    ├── domain/                 # Pure cart, scoring, defense, local-verdict rules
    ├── screens/                # Intro, shop, reveal, defense, result
    ├── services/               # AI verdict client
    ├── state/                  # Initial game state
    └── ui/                     # DOM, HUD, cart, verdict components
src/
├── worker.js                   # Worker entry and asset fallback
├── http/                       # JSON/CORS helper
├── routes/                     # Verdict endpoint orchestration
├── services/                   # Gemini request and prompt
└── validation/                 # Request and Gemini response validation
tests/
├── domain/                     # Catalog and game-rule tests
├── services/                   # API client tests
└── worker/                     # Worker contract tests
docs/
├── architecture.md             # Module boundaries and maintenance guide
└── zdravy-nakup-prehlad-predmetov.typ/.pdf
wrangler.toml                   # Worker and static-assets configuration
```

See [docs/architecture.md](docs/architecture.md) for data flow and maintenance guidance.

## Local development

### Prerequisites

- Node.js **22.12.0 or newer**
- npm

### Install and run

```sh
npm install
npm run dev
```

Wrangler serves the game at `http://localhost:8787` by default. Both the static frontend and `/api/verdict` run in the same local Worker environment.

### Tests and validation

```sh
npm test
npx wrangler deploy --dry-run
```

The tests cover catalog integrity, cart rules, scoring, defense validation, local and remote verdict normalization, timeout/failure handling, Worker responses, and static-asset routing.

## Gemini configuration

The deployed game calls the same-origin `POST /api/verdict` endpoint. Gemini requires the `GEMINI_API_KEY` Worker secret; it must never be placed in frontend files.

For local AI responses, create `.dev.vars` (already git-ignored):

```sh
GEMINI_API_KEY=your-google-ai-studio-key
```

Without this variable, the local Worker returns a server configuration error and the browser falls back to the local verdict. The rest of the game remains fully playable.

## Deployment

One Cloudflare Worker serves both static assets and the API. Existing assets are served directly at the edge without invoking the Worker; unmatched API requests use the Worker fetch handler.

```sh
npm install
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npm run deploy
```

The Gemini key must be created in Google AI Studio. Keep the existing `account_id` and Worker settings in `wrangler.toml` unless intentionally changing the deployment target.

## Educational documents and catalog maintenance

`docs/zdravy-nakup-prehlad-predmetov.typ` and its generated PDF contain the item overview and teacher guide. They remain in Slovak.

The JavaScript catalog and the Typst/PDF overview are intentionally separate copies. If an item, price, point value, or explanation changes, update both copies and regenerate the PDF. See the [catalog maintenance section](docs/architecture.md#catalog-maintenance) for details.

## Credits

Created by **Jakub Majda and Jozef Steinhübl** for **Cholesterol pod kontrolou**, septima, **Gymnázium Karola Štúra, Modra**.
