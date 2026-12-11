# Exit Door — Paper-rich, exit-poor?

**Data provided by CoinGecko.** A Solana long-tail liquidity dashboard that answers one question: high volume — but can you actually leave?

> **Verified snapshot:** `data/snapshot.json`, generated **2026-12-05T23:03:04Z** (methodology `exit-door-v1.0.0`). 500 category rows → 332 eligible → 50 shortlisted → **32 scored** at 100% coverage, 0 partial errors.
>
> **Verified headline:** **19 of 32** heavily traded Solana-ecosystem tokens moved **more than 10× their observed weaker-side 2% exit depth in 24 hours** (median **11.9×**; $956.6m total 24h volume vs $80.9m observed exit depth; about **$0.085 depth per $1 of volume**). Median observed exit capacity is **$1.71m** per token. 4 tokens (FIGHT, ZBCN, ARX, ZEREBRO) had exit depth below both 1% of 24h volume and 0.5% of market cap. 17/32 tokens had top-10 holders above 70% (median 71.3%). Signal split: 31 Quiet resilience, 1 Watch, **0 fragile-momentum** (highest fragility 55, below the 75 threshold).
>
> **Limits, stated plainly:** volume is a 24h flow and exit depth is a stock observed at one point in time — the ratio compares trading intensity with the visible exit door, not guaranteed executable sell proceeds. The universe is a top-volume enriched shortlist (rank > 100, $1m–$500m market cap, ≥ $50k 24h volume), not the whole Solana long tail. This is analytics, not investment advice. A fresh snapshot is scheduled for 09:00 14/12/2026 (Vietnam time) before the submission deadline; figures above are from the 05/12 snapshot and will be re-verified then.

## What was built from 1 December 2026

This project is new for the Long Tail hackathon (build window 1–15 December 2026). Everything in this repo — the snapshot pipeline, scoring, prototype dashboard, methodology and narrative — was built from 1 December onwards. There is no pre-existing project behind it.

## Product idea

Exit Door measures whether Solana long-tail value can actually exit before liquidity breaks. It separates:

- **Momentum** — price/volume strength and consistency.
- **Fragility** — thin 2% depth, venue concentration, spread, FDV overhang, volatility/drawdown and holder concentration.

The headline question is deliberately shareable: **“High volume does not mean you can leave.”**

## Setup

Prerequisites: **Node.js ≥ 20** and **Python 3** (only for the static server). No npm dependencies to install.

```bash
git clone <repo-url>
cd exit-door-long-tail-analytics
npm test          # 4/4 unit tests: ticker filtering, coverage handling, category resolution, snapshot builder
```

### Run the dashboard (no API key needed)

The committed snapshot is loaded by the frontend; without it the page keeps a clearly labelled mock fallback.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/prototype/`.

### Refresh the snapshot (server-side only)

Copy `.env.example` to `.env` and fill in your own key — **never commit `.env`, never paste a key into chat, the frontend, or a log.**

```bash
cp .env.example .env   # COINGECKO_API_KEY=... (server-side only)
npm run snapshot -- --pages=2 --shortlist=50
```

Preferred in Muse: register the CoinGecko key through the secure custom-connector flow (`custom.coingecko`, host `pro-api.coingecko.com`, header `x-cg-pro-api-key`) and run:

```bash
COINGECKO_CREDENTIAL_NAME=custom.coingecko npm run snapshot -- --pages=2 --shortlist=50
```

Outputs are `data/snapshot.json` and `data/snapshot.csv` (both git-ignored). See `docs/data-pipeline.md` for the full pipeline and the first-live-data validation gate.

## How CoinGecko API is used

Implemented data flow (`src/snapshot.mjs`, `src/scoring.mjs`):

1. Resolve the Solana Ecosystem category at runtime from `/coins/categories/list`.
2. `GET /coins/markets` builds the category universe and exclusion funnel.
3. Coin detail resolves categories and the Solana mint for the shortlist.
4. `GET /coins/{id}/tickers?depth=true` supplies spread, venue concentration and weaker-side 2% cost-to-move depth.
5. Solana token info/data supply holder distribution, total reserve, FDV and top-pool context where available.
6. The server-side job keeps the API key out of the browser/repo/output, records `generatedAt`, funnel, coverage, partial errors and methodology version, and writes normalized JSON + CSV.

Attribution: **Data provided by CoinGecko** (and GeckoTerminal attribution where required), placed beside the data in the dashboard, share card and footer.

## How Solana is used

Solana is not a label. The final product resolves Solana mints, joins listed coins to Solana pools, scores Solana onchain-only pools separately, and shows pool reserve, age, churn, FDV/reserve and holder concentration. Every scored token in the 05/12 snapshot carries a verified Solana mint, holder distribution and top-pool reserve.

## Methodology

Resilience score (0–100):

- Exit capacity: 25
- Venue/pool concentration: 20
- Spread: 15
- Healthy turnover: 10
- FDV overhang: 10
- Volatility/drawdown: 10
- Holder concentration: 5
- Freshness/coverage: 5

`Fragility = 100 - Resilience`.

Missing fields reduce coverage and are reweighted; they are not silently treated as zero. Tokens below the coverage threshold belong in an “insufficient data” group.

## Screenshots

`docs/screenshots/` holds 3 real captures from the running dashboard on the verified 05/12 snapshot, taken on a phone on 07/12/2026: hero headline (`hero-phone-20261207.jpg`), ranking table (`ranking-phone-20261207.jpg`) and token detail for ZBCN (`detail-zbcn-phone-20261207.jpg`). No mock captures are presented as real data.

## What remains before submission

- Re-run the snapshot at 09:00 14/12/2026 and re-verify the headline (cron already scheduled).
- Public GitHub repo, live demo and demo video approved by the owner on 09/12/2026; publishing in progress (see `docs/submission-checklist.md`).
- Demo video (≤3 minutes, `docs/video-script.md`) built from the real screenshots.
- Submit before **06:59 on 16/12/2026 Vietnam time** after rechecking the live deadline.

## Safety

- Never commit or expose an API key.
- Never present mock data as live.
- Not investment advice.
