# Server-side CoinGecko snapshot pipeline

Status on 06/12/2026: live snapshot generated through `custom.coingecko` at 2026-12-05T23:03:04Z. Funnel: 500 category rows, 332 eligible, 50 shortlisted, 18 excluded after detail, 32 scored at 100% coverage, 0 partial errors. Verified headline: 19/32 scored tokens traded more than 10× observed weaker-side 2% exit depth in 24h (median 11.9×). Volume is a flow and depth is a stock, so this is an intensity-versus-door comparison, not executable proceeds.

## What it does

1. Resolves the Solana Ecosystem category from `/coins/categories/list` at
   runtime instead of hard-coding an unverified category ID.
2. Reads `/coins/markets` for that category with 24h/7d/30d changes.
3. Publishes an exclusion funnel for rank, market-cap band, volume and stale
   rows. Default universe: rank >100 when present, $1m–$500m market cap,
   at least $50k 24h volume; the top 50 eligible by volume are enriched.
4. For each shortlisted coin, reads coin detail for categories and the Solana
   mint, then `/coins/{id}/tickers?depth=true`.
5. Excludes anomaly/stale/old tickers. Exit capacity sums the weaker of the
   up/down 2% cost-to-move values per clean venue. This is observed depth,
   not guaranteed executable liquidity.
6. When a Solana mint exists, reads token info (holder distribution) and
   token data with top pools (total reserve/FDV/volume where available).
7. Scores momentum/fragility with `exit-door-v1.0.0`, records component
   coverage plus depth/HHI/Solana-mint/holder/reserve coverage counts, and
   labels coverage below 60% as `Insufficient data`.
8. Writes JSON + CSV from the same snapshot. Partial endpoint failures are
   recorded per token instead of silently replacing data.

## Run the live snapshot

Preferred in Muse: register a custom connector for provider `coingecko`,
host `pro-api.coingecko.com`, API-key placement
`custom_header:x-cg-pro-api-key`. The user enters the emailed key only on the
secure capture page. Then:

```bash
npm test
COINGECKO_CREDENTIAL_NAME=custom.coingecko npm run snapshot -- --pages=2 --shortlist=50
```

The CLI obtains only an `hsurr:*` surrogate; Sentinel swaps in the real key
on approved egress. In an authorized external server environment,
`COINGECKO_API_KEY` may instead be supplied through the server environment.
Never put the raw key in chat, frontend, repo, argv or logs.

Outputs default to `data/snapshot.json` and `data/snapshot.csv`, both ignored
by Git. Serve the project root and open `/prototype/`; the frontend loads
`../data/snapshot.json`, otherwise it keeps the labelled mock fallback.

## First live-data validation gate

Before using any headline:

- Verify the key/plan and endpoint access, especially ticker depth, token
  info/holders and token top pools.
- Inspect at least 10 tokens manually against CoinGecko/GeckoTerminal pages.
- Report category rows, exclusions, shortlist size, depth coverage, holder
  coverage and partial errors beside the headline.
- Recalculate the fragile-momentum share only across sufficiently covered
  enriched tokens; do not generalize it to the whole Solana market.
- If coverage is poor or the finding disappears, revise the story instead of
  forcing the mock narrative.
