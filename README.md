# Exit Door — Paper-rich, exit-poor?

**Data provided by CoinGecko.** A Solana long-tail liquidity dashboard that answers one question: high volume — but can you actually leave?

Live demo: https://duonghong1809.github.io/exit-door/prototype/

> **Verified snapshot:** `data/snapshot.json`, generated **2026-12-14T03:28:45Z** (methodology `exit-door-v1.0.0`). 500 category rows → 294 eligible → 50 shortlisted → 10 excluded after detail → **40 scored** at 100% coverage, 0 partial errors. Depth, venue HHI, Solana mint and holder data: 40/40. Pool reserve: 38/40.
>
> **Verified headline:** In our selected **40-token sample**, **14 tokens** had 24h volume **more than 10× their weaker-side 2% exit depth** at snapshot (median **5.3×**; $503.7m total 24h volume vs $95.1m observed exit depth; about **$0.189 depth per $1 of volume**). Median observed exit capacity is **$1.42m** per token. 3 tokens (META, FIGHT, ZBCN) had exit depth below both 1% of 24h volume and 0.5% of market cap. 22/40 tokens had top-10 holders above 70% (median 74.1%). Signal split: 39 Quiet resilience, 1 Watch, **0 fragile-momentum** (highest fragility 52, below the 75 threshold).
>
> **This number moved, and we say so:** the 05/12 snapshot found 19 of a selected 32-token sample above 10× (median 11.9×). The sample is a top-volume shortlist, so its composition churns (32 → 40 scored) and total volume roughly halved ($956.6m → $503.7m). Treat the share above 10× as a snapshot reading, not a stable property of the Solana long tail.
>
> **Limits, stated plainly:** volume is a 24h flow and exit depth is a stock observed at one point in time — the ratio compares trading intensity with the visible exit door, not guaranteed executable sell proceeds. It is a **screening signal**, not proof that a sale of any given size is hard or easy. The universe is a top-volume enriched shortlist (rank > 100, $1m–$500m market cap, ≥ $50k 24h volume), not the whole Solana long tail. This is analytics, not investment advice.

## Sell-quote reality check (Jupiter, quote only)

We tested the screening signal against real sell quotes. Rules were fixed before quoting: sell into USDC via Jupiter, **quote only — no transaction**; primary size **$10,000**, with a pre-declared **$50,000 stress test**; pair chosen from the scored sample by 24h volumes within 20% of each other, then the largest gap in volume-to-depth ratio. That rule selected **ZBCN** (24h volume $7.06m, ratio 102.0×) vs **GALA** ($5.96m, ratio 1.32×) — volumes 18.4% apart, ratio gap 77×. Quotes taken near-simultaneously on 2026-12-14T03:59Z (`docs/jupiter-quote-check.md`, raw record in `docs/jupiter-quotes-2026-12-14.json`):

| Token | Size | Jupiter quote (sell → USDC) | Price impact |
|---|---|---|---|
| ZBCN (ratio 102×) | $10,000 | $9,905.75 out (Meteora DLMM / Whirlpool / BisonFi) | 1.40% |
| ZBCN | $50,000 stress | $45,506.75 out | 9.41% |
| GALA (ratio 1.32×) | $10,000 | **No full route** — Jupiter could only route part of the amount (partial out ≈ $5,978) | — |
| GALA | $50,000 stress | **No full route** (partial out ≈ $5,823) | — |

The result ran **against** the simple prediction, and we kept it as-is: the high-ratio token sold $10k on Solana with ~1.4% impact, while the low-ratio token could not be fully routed on Solana at all. The reason is visible in the same snapshot: GALA's $4.51m observed depth sits on centralized venues, while its Solana pool reserve is only about $37.8k (onchain 24h volume ≈ $2.1k). **Where the exit door is matters as much as how wide it looks.** That is why the ratio is labelled a screening signal: it flags tokens to inspect, and the inspection must check which venue — CEX order book or Solana pool — actually holds the depth.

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
git clone https://github.com/Duonghong1809/exit-door.git
cd exit-door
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

Outputs are `data/snapshot.json` and `data/snapshot.csv`. See `docs/data-pipeline.md` for the full pipeline and the first-live-data validation gate.

## How CoinGecko API is used

Implemented data flow (`src/snapshot.mjs`, `src/scoring.mjs`):

1. Resolve the Solana Ecosystem category at runtime from `/coins/categories/list`.
2. `GET /coins/markets` builds the category universe and exclusion funnel.
3. Coin detail resolves categories and the Solana mint for the shortlist; stablecoin / wrapped / liquid-staking / staked / bridged / tokenized-stock / tokenized-commodity categories are excluded after detail.
4. `GET /coins/{id}/tickers?depth=true` supplies spread, venue concentration and weaker-side 2% cost-to-move depth.
5. Solana token info/data supply holder distribution, total reserve, FDV and top-pool context where available.
6. The server-side job keeps the API key out of the browser/repo/output, records `generatedAt`, funnel, coverage, partial errors and methodology version, and writes normalized JSON + CSV.

Attribution: **Data provided by CoinGecko** (and GeckoTerminal attribution where required), placed beside the data in the dashboard, share card and footer.

## How Solana is used

Solana is not a label. The product resolves Solana mints, joins listed coins to Solana pools, and shows pool reserve, FDV/reserve and holder concentration. Every scored token in the 14/12 snapshot carries a verified Solana mint and holder distribution; 38/40 carry a top-pool reserve. The Jupiter sell-quote check above tests the Solana exit directly, quote-only.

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

Known methodology limits, from the 14/12 refilter:

- The top-50-by-volume shortlist biases the sample toward currently hot tokens and churns between snapshots (32 scored on 05/12, 40 on 14/12), so sample shares are not directly comparable as a time series.
- Exit depth sums the weaker 2% side across observed clean tickers, mostly centralized venues; it is not Solana-pool exit capacity (see the Jupiter check).
- HHI covers at most the first 100 tickers returned per coin; holder distribution is beta data across all wallet types.
- In this universe the fragility threshold (≥75 with momentum ≥65) has not triggered in either snapshot (max fragility 55, then 52), so the signal split is currently uninformative; the ratio distribution carries the finding.

## Screenshots

`docs/screenshots/` holds 3 real captures from the running dashboard on the verified 05/12 snapshot, taken on a phone on 07/12/2026: hero headline, ranking table and token detail for ZBCN. No mock captures are presented as real data. The live demo now loads the 14/12 snapshot.

## Safety

- Never commit or expose an API key.
- Never present mock data as live.
- Not investment advice.
