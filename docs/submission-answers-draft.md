# Exit Door — submission answers (updated 14/12/2026, expanded 121-token snapshot)

Deadline: submissions close 15 December 2026, 23:59 UTC = 06:59 16/12/2026 Vietnam time, on Superteam Earn. One project, one track.
Required: live project link, public GitHub repo, demo video up to 3 minutes, short answers on how CoinGecko and Solana were used.

- Live demo: https://duonghong1809.github.io/exit-door/prototype/
- Public repo: https://github.com/Duonghong1809/exit-door
- Demo video: to be uploaded once by the owner from the 14/12 final build (captions only, under 3 minutes), then the link inserted here.

## One-line pitch
Exit Door answers one question for Solana long-tail tokens: high volume — but can you actually leave?

## What it does / usefulness
Market cap says what a token is worth on paper; it does not say whether holders can exit.
Exit Door scores a selected sample of heavily traded Solana-ecosystem tokens (rank > 100, $1m–$500m market cap, ≥ $50k 24h volume; top 160 eligible by volume enriched) on momentum vs fragility: weaker-side 2% exit depth, venue concentration (HHI), spread, pool reserve and holder concentration.
In our selected 121-token sample at the 2026-12-14T07:08:33Z snapshot, 64 tokens (52.9%) had 24h volume more than 10× their weaker-side 2% exit depth (median ratio 12.2×, p25 3.9×, p75 32.0×; 81/121 over 5×; $657.3m volume vs $115.4m observed exit depth; median exit capacity $210k). Narrow exits concentrate deeper in the tail: by shortlist rank (position in the top-160 shortlist ordered by volume before detail exclusions, not re-ranked within the scored 121), ranks 51–160 (n=81) had median ratio 14.3× and 63.0% over 10×, vs the top-50 subset (n=40) at 6.2× and 32.5%. Venue concentration is the strongest correlate (HHI vs ratio, Spearman +0.55); holder concentration is a separate, orthogonal risk (Spearman −0.07, yet top-10 holders over 70% in 68/121).
Earlier readings stay on the record, not cherry-picked: 19 of a selected 32, median 11.9× (05/12), and 14 of a selected 40, median 5.3× (14/12 morning, top-50 shortlist). The sample churns with the top-volume shortlist, so each share is a snapshot reading on its selected sample, not a property of the whole Solana long tail.
A trader, researcher or writer can use the ranking table, token drill-down, share card and CSV every week to see which exits widened or narrowed. Analytics only, not investment advice; limits are stated in the README (volume is a 24h flow, depth is a point-in-time stock summed over observed tickers while volume is market-wide — observed ticker volume totals $1,046m vs $657m headline, median observed/market 1.00, with a few tokens barely observed; the ratio is a screening signal, not proof a sale of a given size is hard or easy, and not executable proceeds).

## How CoinGecko was used
CoinGecko data drives the whole product, server-side only (API key never reaches browser/repo):
1. `/coins/categories/list` resolves the Solana Ecosystem category at runtime.
2. `/coins/markets` builds the universe and exclusion funnel (500 category rows → 294 eligible → 160 shortlisted → 39 excluded after detail → 121 scored).
3. Coin detail resolves categories and the Solana mint for the shortlist.
4. `/coins/{id}/tickers?depth=true` supplies spread, venue concentration and weaker-side 2% cost-to-move depth.
5. Solana token info/data supply holder distribution, total reserve, FDV and top-pool context.
The pipeline records generatedAt, funnel, coverage (121/121 depth/HHI/mint/holders, 113/121 pool reserve, 0 partial errors), partial errors and methodology version (exit-door-v1.0.0), and writes normalized JSON + CSV (`data/snapshot.json` / `data/snapshot-expanded.json`, `data/snapshot.csv` / `data/snapshot-expanded.csv`; the 14/12 morning 40-token snapshot is preserved as `data/snapshot-morning-40.json`). Attribution "Data provided by CoinGecko" sits beside the data in the dashboard, share card and footer.

## How Solana was used
Solana is the subject and the join key, not a label: every scored token carries a verified Solana mint and holder distribution, 113/121 carry a top-pool reserve (top-10 holders above 70% in 68/121, median 73.6%).
We also tested the Solana exit directly with Jupiter sell quotes (quote only, no transaction, no wallet). All 40 morning-snapshot tokens were quoted at $10,000 to USDC in one near-simultaneous window (2026-12-14 07:30–07:33Z): 30 succeeded and 10 failed, in three distinct groups — 5 no-route ("No routes found": TNSR, ZAMA, PORTAL, CHZ, WOO), 4 not-tradable mints on Jupiter (RIF, CITY, FXION, ORDI; a support/delisting fact, reported separately from thin liquidity), and 1 partial route that does not consume the full amount (GALA). So 5–6 of 40 had no full Solana route at $10k, plus 4 not-tradable — not "25% cannot be sold". Among successful quotes the ratio barely predicted impact (Spearman +0.23, n=30; bucket medians non-monotonic; 14/30 impact above 2%), and the tails are reported as shortfall: C98 returned $1,237 out (87.6% shortfall; Jupiter's reported 100% price impact does not match its own out-amount and is not presented as the loss), BAT $3,461 (65.4% shortfall). A pre-registered pair check the same morning (volumes within 20%, largest ratio gap: ZBCN 102× vs GALA 1.32×) also ran against the simple prediction and was kept as-is: ZBCN quoted $9,905.75 at $10k with 1.40% impact ($50k pre-declared stress test: $45,506.75, 9.41%), while GALA could not be fully routed — its observed depth sits on centralized venues and its Solana reserve is only about $37.8k. Where the exit door is matters as much as how wide it looks. Full records: `docs/jupiter-quote-check.md`, `docs/jupiter-many-analysis-2026-12-14.md`, raw quotes in `docs/jupiter-quotes-2026-12-14.json` and `docs/jupiter-many-retry-2026-12-14.json`.

## Execution / how a judge runs it
README has setup, `.env.example`, CoinGecko/Solana sections, methodology and data limits; `npm test` passes 4/4. The live demo loads the committed 121-token snapshot (`data/snapshot.json`); the CSV in `data/snapshot.csv` matches it row for row.

## Still needed before submitting (owner approvals)
- [ ] Upload the final demo video once (YouTube / Loom / X) and insert the link.
- [ ] Solana wallet for possible USDC payout (provide/approve).
- [ ] Final submit on Superteam Earn before 06:59 16/12/2026 VN (explicit approval; recheck live deadline in the UI).
