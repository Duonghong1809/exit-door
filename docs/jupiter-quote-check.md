# Jupiter sell-quote reality check — 2026-12-14

Quote only. No swap transaction was built, signed or sent; no wallet was used.

## Rules fixed before quoting

1. Jupiter quote selling the token into USDC (`EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`), quote only, never a trade.
2. Primary size **$10,000**. A **$50,000 stress test** was declared in advance; the primary size does not change after seeing results.
3. Pair selected from the scored 14/12 snapshot sample by rule, not by hand: 24h volumes within 20% of each other, then the largest gap in volume-to-weaker-side-2%-depth ratio. Both quotes taken near-simultaneously; route and timestamp recorded.
4. If price impact is low or contrary to prediction, keep the result, fix the presentation, do not swap tokens or drop the check. The volume/depth ratio is a **screening signal**, not proof that selling the tested size is hard or easy.

## Selected pair

- **ZBCN** (Zebec Network, mint `ZBCNpuD7YMXzTHB2fhGkGi78MNsHGLRXUhRewNRm9RU`): 24h volume $7,055,847; weaker-side 2% depth $69,174; ratio **102.00×**.
- **GALA** (mint `eEUiUs4JWYZrp72djAGF1A8PhpR6rHphGeGN7GbVLp6`): 24h volume $5,960,063; weaker-side 2% depth $4,508,616; ratio **1.32×**.
- Volume difference 18.4% (within the 20% rule); ratio gap 77.2×, the largest in the sample.

Amounts were sized from CoinGecko snapshot prices (ZBCN $0.00130699, 6 decimals; GALA $0.00112832, 8 decimals), so the shortfall against the nominal size mixes snapshot-vs-live price difference with price impact. `priceImpactPct` below is Jupiter's own estimate, shown as a percentage.

Endpoint: `GET https://lite-api.jup.ag/swap/v1/quote` with `slippageBps=50`. Raw record: `docs/jupiter-quotes-2026-12-14.json`.

## Results (2026-12-14T03:59Z)

| Token | Size | Requested (UTC) | Quote out (USDC) | Shortfall vs nominal | priceImpactPct | Route |
|---|---|---|---|---|---|---|
| ZBCN | $10,000 primary | 03:59:02.809 | $9,905.75 | 0.94% | 1.40% | Meteora DLMM 41% + Whirlpool 49% + BisonFi 100% (hop) + Meteora DLMM 10% |
| GALA | $10,000 primary | 03:59:02.8 (parallel) | **No full route** (HTTP 400 `ROUTE_PLAN_DOES_NOT_CONSUME_ALL_THE_AMOUNT`; partial out ≈ $5,978.22) | — | — | — |
| ZBCN | $50,000 stress test | 03:59:03.996 | $45,506.75 | 8.99% | 9.41% | Whirlpool 65% + Meteora DLMM 27% + BisonFi 100% (hop) + Meteora DLMM 8% |
| GALA | $50,000 stress test | 03:59:04.0 (parallel) | **No full route** (partial out ≈ $5,822.68) | — | — | — |

## Interpretation — contrary to the simple prediction, kept as-is

The high-ratio token (ZBCN, 102×) sold $10,000 on Solana with about 1.4% price impact; only the $50,000 stress size hurt (9.41%). The low-ratio token (GALA, 1.32×) could not be fully routed on Solana even at $10,000.

The snapshot itself explains why: GALA's observed depth is centralized-venue depth (top venue BloFin spot, 36.8% of observed volume), while its Solana pool reserve is about $37,846 with onchain 24h volume of about $2,132. ZBCN's Solana reserve is about $138,999 with onchain 24h volume of about $156,555.

Conclusion for presentation: the volume/depth ratio screens for tokens whose trading intensity dwarfs the *observed* exit door, but it does not say where that door is. A complete exit check must separate CEX order-book depth from Solana pool depth. We report the ratio as a screening signal only.
