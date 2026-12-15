# Exit Door — Paper-rich, exit-poor?

**Data provided by CoinGecko.** A Solana long-tail liquidity dashboard that answers one question: high volume — but can you actually leave?

Live demo: https://duonghong1809.github.io/exit-door/prototype/

> **Verified headline (expanded sample, 2026-12-14 afternoon):** In our selected **121-token sample**, **64 tokens (52.9%)** had 24h volume **more than 10× their weaker-side 2% exit depth** at snapshot (median ratio **12.2×**, p25 3.9×, p75 32.0×; 81/121, 66.9%, were over 5×). Total 24h volume was $657.3m vs $115.4m observed exit depth (about $0.176 depth per $1 of volume); median observed exit capacity was **$210k** per token. 8 tokens (AGENC, SI, ETCHY, FWOG, ZEUS, BATON, ZBCN, CLAUDIA) had exit depth below both 1% of 24h volume and 0.5% of market cap. Top-10 holders were above 70% in 68/121 tokens (median 73.6%). Signal split: 110 Quiet resilience, 11 Watch, **0 fragile-momentum** (highest fragility 67, below the 75 threshold).
>
> **Verified snapshot:** `data/snapshot.json` (identical to `data/snapshot-expanded.json`), generated **2026-12-14T07:08:33Z** (methodology `exit-door-v1.0.0`). 500 category rows → 294 eligible → 160 shortlisted → 39 excluded after detail → **121 scored**, 0 partial errors. Depth, venue HHI, Solana mint and holder data: 121/121. Pool reserve: 113/121. The live demo loads this 121-token snapshot.
>
> **Limits, stated plainly:** volume is a 24h flow and exit depth is a stock observed at one point in time — the ratio compares trading intensity with the visible exit door, not guaranteed executable sell proceeds. It is a **screening signal**, not proof that a sale of any given size is hard or easy. The universe is a top-volume enriched shortlist (Solana Ecosystem category, rank > 100, $1m–$500m market cap, ≥ $50k 24h volume, top 160 eligible by volume), not the whole Solana long tail: 52.9% is a reading on this selected sample, not a property of all Solana long-tail tokens. This is analytics, not investment advice.

## Where the narrow exits sit

- **Depth gradient:** by **shortlist rank** — a token's position in the top-160 shortlist ordered by 24h volume *before* the 39 detail exclusions, not re-ranked within the 121 scored tokens — ranks 51–160 (n=81 scored) had median ratio **14.3×**, 63.0% over 10× and median exit capacity $103k, vs the top-50 subset (n=40 scored) at median 6.2×, 32.5% over 10× and median exit $1.37m. Narrow exits concentrate deeper in the long tail, not at its head.
- **Worst volume bucket:** $1–3m/day — 41/59 tokens (69.5%) over 10×.
- **Venue concentration:** venue HHI vs volume-to-depth ratio, Spearman **+0.55**. HHI < 0.15: median ratio 3.8×, 22% over 10×; HHI > 0.5: 37.5×, 78% over 10×. The top venue holds >50% of observed ticker volume in 44/121 tokens; venue HHI median is 0.225.
- **Volume quality:** turnover (24h volume / market cap) > 0.4 (18 tokens): median ratio 36.1×, 83% over 10×, vs turnover < 0.05: median 3.9×, 33%. Market cap < $5m: median ratio 65.8× vs > $100m: 4.1×.
- **Holder risk is orthogonal:** holder top-10 vs ratio, Spearman −0.07, yet top-10 > 70% in 56% of tokens and the triple overlap (ratio >10× + holder >70% + HHI >0.3) occurs in 18/121. Screen exit narrowness and holder concentration separately.
- Pump.fun ecosystem (19 tokens, median ratio 27.0×, 84% over 10×) and AI Agents (12, 24.8×, 83%) are the narrowest categories; exit capacity is below $100k in 43/121 tokens. Full cuts and data-quality limits: `docs/deep-market-analysis-2026-12-14.md`; summary: `docs/summary-expanded.json`.

**Observed vs market volume (methodology note):** the ratio's numerator is CoinGecko's market-wide 24h volume, while exit depth is summed only over the clean tickers we could observe — the two scopes differ, in both directions. Summed observed ticker volume is $1,046m against $657m headline volume (median observed/market ratio 1.00; observed exceeds market volume for 75/121 tokens, driven by a few anomalous venue tickers), while a few tokens are barely observed at all (e.g. AGENC: $0.135m observed vs $1.68m market volume, 8%). Extreme ratios (ETCHY 4,367× on $645 depth, SI 1,211×, BATON 1,082×) should be read as "no measurable exit at 2% in observed tickers", not literal proceeds; that is why the headline uses the median, not the mean (89.1×).

## Sell-quote reality check (Jupiter, quote only)

We tested the screening signal against real sell quotes. Rules were fixed before quoting: sell into USDC via Jupiter, **quote only — no transaction, no wallet**; primary size **$10,000**, with a pre-declared **$50,000 stress test** for the pair check.

### 40-token check (2026-12-14 afternoon)

All 40 tokens from the morning snapshot were quoted for a $10,000 sell to USDC in one near-simultaneous window (07:30:09–07:33:44Z). **30 quotes succeeded; 10 failed**, and the failures are not all the same thing:

- **5 no-route** — Jupiter returned "No routes found" (TNSR, ZAMA, PORTAL, CHZ, WOO): no Solana route at that size.
- **4 not-tradable** — Jupiter returned "token is not tradable" (RIF, CITY, FXION, ORDI): the mint is not supported/tradable on Jupiter, which is a different fact from thin liquidity and is reported separately, not as "cannot sell on Solana".
- **1 partial route** — GALA: a route exists but does not consume the full $10,000 amount.

So the honest headline is **5–6 of 40 with no full Solana route at $10k**, plus 4 not-tradable mints — not "25% cannot be sold". Among the 30 successful quotes, Spearman correlation between volume-to-depth ratio and price impact was only **+0.23**, and median impact by ratio bucket was non-monotonic (<2: 2.48%; 2–5: 0.70%; 5–10: 17.03%; 10–50: 2.27%; >50: 1.87%). 14/30 quotes had impact above 2%. The real exit risk sits in the no-route group plus extreme-impact tails, not in the highest ratios. For the tails we report shortfall (USDC out vs the $10,000 nominal size), not just Jupiter's impact field: C98 returned only **$1,237 out — an 87.6% shortfall** (Jupiter's reported price impact for C98 was 100%, which does not match its own out-amount, so we do not present "100% impact" as the loss); BAT returned $3,461 (65.4% shortfall, 65.5% reported impact); SOON $6,596 (34.0% shortfall). Raw record: `docs/jupiter-many-retry-2026-12-14.json`; analysis: `docs/jupiter-many-analysis-2026-12-14.md`.

### Pair check (2026-12-14 morning) — a contrary result, kept as-is

Pair chosen from the morning scored sample by a rule published before quoting: 24h volumes within 20% of each other, then the largest gap in volume-to-depth ratio. That selected **ZBCN** (24h volume $7.06m, ratio 102.0×) vs **GALA** ($5.96m, ratio 1.32×) — volumes 18.4% apart, ratio gap 77×. Quotes taken near-simultaneously on 2026-12-14T03:59Z (`docs/jupiter-quote-check.md`, raw record in `docs/jupiter-quotes-2026-12-14.json`):

| Token | Size | Jupiter quote (sell → USDC) | Price impact |
|---|---|---|---|
| ZBCN (ratio 102×) | $10,000 | $9,905.75 out (Meteora DLMM / Whirlpool / BisonFi) | 1.40% |
| ZBCN | $50,000 stress | $45,506.75 out | 9.41% |
| GALA (ratio 1.32×) | $10,000 | **No full route** — Jupiter could only route part of the amount (partial out ≈ $5,978) | — |
| GALA | $50,000 stress | **No full route** (partial out ≈ $5,823) | — |

The result ran **against** the simple prediction, and we kept it as-is: Jupiter returned a full quote for the $10,000 ZBCN test, with 1.4% estimated price impact. No trade was executed. Meanwhile, the low-ratio token could not be fully routed on Solana at all. The reason is visible in the same snapshot: GALA's $4.51m observed depth sits on centralized venues, while its Solana pool reserve is only about $37.8k (onchain 24h volume ≈ $2.1k). **Where the exit door is matters as much as how wide it looks.** That is why the ratio is labelled a screening signal: it flags tokens to inspect, and the inspection must check which venue — CEX order book or Solana pool — actually holds the depth.

## Earlier readings (history, reported not cherry-picked)

The 121-token expanded sample is the headline; the two earlier readings stay on the record because the top-volume shortlist churns and the share above 10× moves with sample composition:

- **05/12/2026, selected 32-token sample:** 19 over 10×, median 11.9×.
- **14/12/2026 morning, selected 40-token sample** (top-50 shortlist; snapshot preserved as `data/snapshot-morning-40.json`): 14 over 10×, median 5.3×; $503.7m volume vs $95.1m observed exit depth; median exit capacity $1.42m; 22/40 top-10 holders above 70% (median 74.1%); 0 fragile-momentum (highest fragility 52).
- **14/12/2026 afternoon, selected 121-token sample** (top-160 shortlist): 64/121 over 10×, median 12.2× — the headline above.

Treat each share as a snapshot reading on its selected sample, not a stable property of the Solana long tail, and not a directly comparable time series.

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

The committed snapshot (`data/snapshot.json`, the 121-token expanded sample) is loaded by the frontend; without it the page keeps a clearly labelled mock fallback.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/prototype/`.

### Refresh the snapshot (server-side only)

Copy `.env.example` to `.env` and fill in your own key — **never commit `.env`, never paste a key into chat, the frontend, or a log.**

```bash
cp .env.example .env   # COINGECKO_API_KEY=... (server-side only)
npm run snapshot -- --pages=2 --shortlist=160
```

Outputs are `data/snapshot.json` and `data/snapshot.csv`. See `docs/data-pipeline.md` for the full pipeline and the first-live-data validation gate. Snapshots are point-in-time: re-running later reads a moved market and will not reproduce these exact numbers.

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

Solana is not a label. The product resolves Solana mints, joins listed coins to Solana pools, and shows pool reserve, FDV/reserve and holder concentration. Every scored token in the 121-token snapshot carries a verified Solana mint and holder distribution; 113/121 carry a top-pool reserve. The Jupiter sell-quote checks above test the Solana exit directly, quote-only.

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

Known methodology limits:

- The top-volume shortlist biases the sample toward currently hot tokens and churns between snapshots (32 scored on 05/12, 40 on 14/12 morning, 121 on 14/12 afternoon with a widened shortlist), so sample shares are not directly comparable as a time series and do not generalise to the whole Solana long tail.
- Exit depth sums the weaker 2% side (the weaker of the two cost-to-move directions, not sell-side only) across observed clean tickers, mostly centralized venues; the same liquidity can appear under several tickers/pairs. It is a screening signal, not Solana-pool exit capacity and not executable sell proceeds (see the Jupiter checks).
- The ratio mixes scopes: market-wide 24h volume over depth from observed tickers only (see the observed-vs-market note above).
- HHI covers at most the first 100 tickers returned per coin; holder distribution is beta data across all wallet types.
- In this universe the fragility threshold (≥75 with momentum ≥65) has not triggered in any snapshot (max fragility 55, then 52, then 67), so the signal split is currently uninformative; the ratio distribution carries the finding.

## Screenshots

`docs/screenshots/` holds 3 real captures from the running dashboard on the verified 05/12 snapshot, taken on a phone on 07/12/2026: hero headline, ranking table and token detail for ZBCN. No mock captures are presented as real data. The live demo now loads the 121-token 14/12 afternoon snapshot.

## Safety

- Never commit or expose an API key.
- Never present mock data as live.
- Not investment advice.
