# Architecture

## Overview

The application is a static vanilla JavaScript game served by Cloudflare assets, with one optional same-origin Worker endpoint for Gemini verdicts. There is no frontend build step. Browser modules are loaded natively and the Worker modules are bundled by Wrangler during development or deployment.

## Frontend boundaries

### Entry and state

`public/js/main.js` calls `startApp(root)`. `public/js/app.js` owns the single game-state object and all transitions between intro, shop, checkout reveal, defense, and result. Screens receive state and callbacks; they do not navigate to other screens themselves.

The initial state is created by `createInitialState()`:

```js
{ cart: [], score: 0, defense: "", overview: null }
```

The cart contains item IDs, not item objects. Domain helpers resolve IDs against `public/js/data/items.js`. Starting a new game replaces the entire state object.

### Data and configuration

- `data/categories.js`: category IDs and Slovak display labels.
- `data/items.js`: all 98 item records, prices, hidden points, impact direction, and educational explanations.
- `data/tiers.js`: score tiers and their result text.
- `config.js`: basket size, scoring formula constants, phase labels, endpoint, storage key, and timeout.

Student-facing text remains in Slovak even though filenames, identifiers, and technical documentation use English.

### Domain logic

Modules in `public/js/domain/` do not access the DOM:

- `cart.js`: item resolution, totals, point sum, and eight-item selection rules.
- `scoring.js`: score calculation/clamping, tiers, grades, and presentation formatting.
- `defense.js`: trimmed length and sentence validation.
- `local-overview.js`: deterministic verdict based on basket contents and score.

This separation allows the original rules to be tested directly in Node without browser emulation.

### Services and UI

`services/verdict-api.js` owns the AI request, 15-second abort timeout, response normalization, and failure boundary. It returns `null` on network, HTTP, JSON, timeout, or validation failures. `app.js` then substitutes `createLocalOverview()` and renders the same verdict shape.

`public/js/ui/` contains safe DOM helpers and shared rendering for the HUD, sticky cart, and verdict card. User-provided defense text and dynamic catalog values are assigned with `textContent`, not injected as HTML.

`public/js/screens/` contains one module per game screen. `defense.js` also contains the small loading view used while a verdict is being requested.

### Styles

The original cascade is preserved by loading these files in order:

1. `tokens.css`
2. `base.css`
3. `layout.css`
4. `components.css`
5. `screens.css`

The files separate design tokens/general layout from reusable components and screen-specific rules. The reduced-motion rule remains in `screens.css` and disables animations and transitions.

## Worker request flow

`src/worker.js` is intentionally thin:

- `/api/verdict` → `handleVerdict(request, env)`
- every other request → `env.ASSETS.fetch(request)`

The verdict flow is:

1. Handle CORS preflight and reject non-POST methods.
2. Parse JSON and validate the basket and defense.
3. Require `GEMINI_API_KEY` from the Worker environment.
4. Build the Slovak prompt and request structured output from `gemini-flash-lite-latest`.
5. Parse and normalize Gemini's response, including optional JSON code fences.
6. Preserve the bounded unstructured fallback when Gemini returns non-JSON text.

`src/http/json.js` centralizes JSON/CORS responses. `src/routes/verdict.js` orchestrates status codes and the public response. `src/services/gemini.js` owns the upstream request, schema, and prompt. `src/validation/` contains request and response parsing.

The API key is read only from `env.GEMINI_API_KEY` and is never exposed to browser code.

## Test strategy

Run all tests with:

```sh
npm test
```

The suite uses only `node:test` and `node:assert/strict`; no DOM or test-framework dependency is required. External Gemini and browser API calls are mocked at the fetch boundary. Tests cover catalog integrity, pure domain rules, AI normalization and failures, Worker HTTP contracts, and asset forwarding.

Run the deployment bundle check with:

```sh
npx wrangler deploy --dry-run
```

Browser checks complement the unit tests for complete navigation, API fallback, cart interactions, responsive layout, reduced-motion CSS, animations, and safe rendering of user text.

## Catalog maintenance

The game catalog and teacher document are separate, intentionally manual copies:

- runtime: `public/js/data/items.js`
- teacher source: `docs/zdravy-nakup-prehlad-predmetov.typ`
- generated teacher document: `docs/zdravy-nakup-prehlad-predmetov.pdf`

When changing an item, update the same name, category, price, points, direction, and explanation in the runtime and Typst copies. If practical, move replacement guidance (`swap`) into the teacher document as well. Regenerate the PDF with Typst:

```sh
typst compile docs/zdravy-nakup-prehlad-predmetov.typ
```

Typst is only needed when maintaining the PDF; it is not needed to develop or deploy the game. Run `npm test` and verify the catalog count/category counts and best score after every catalog change. Do not edit only the generated PDF.
