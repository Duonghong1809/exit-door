# Exit Door — submission answers (updated 14/12/2026 from the fresh snapshot)

Deadline: submissions close 15 December 2026, 23:59 UTC = 06:59 16/12/2026 Vietnam time, on Superteam Earn. One project, one track.
Required: live project link, public GitHub repo, demo video up to 3 minutes, short answers on how CoinGecko and Solana were used.

- Live demo: https://duonghong1809.github.io/exit-door/prototype/
- Public repo: https://github.com/Duonghong1809/exit-door
- Demo video: to be uploaded once by the owner from the 14/12 build (captions only, under 3 minutes), then the link inserted here.

## One-line pitch
Exit Door answers one question for Solana long-tail tokens: high volume — but can you actually leave?

## What it does / usefulness
Market cap says what a token is worth on paper; it does not say whether holders can exit.
Exit Door scores a selected sample of heavily traded Solana-ecosystem tokens (rank > 100, $1m–$500m market cap, ≥ $50k 24h volume; top 50 by volume enriched) on momentum vs fragility: weaker-side 2% exit depth, venue concentration (HHI), spread, pool reserve and holder concentration.
In our selected 40-token sample at the 2026-12-14T03:28:45Z snapshot, 14 tokens had 24h volume more than 10× their weaker-side 2% exit depth (median 5.3×; $503.7m volume vs $95.1m observed exit depth). The 05/12 reading was 19 of a selected 32 (median 11.9×); the sample churns and we report both readings instead of cherry-picking.
A trader, researcher or writer can use the ranking table, token drill-down, share card and CSV every week to see which exits widened or narrowed. Analytics only, not investment advice; limits are stated in the README (volume is a 24h flow, depth is a point-in-time stock; the ratio is a screening signal, not proof a sale of a given size is hard or easy).

## How CoinGecko was used
CoinGecko data drives the whole product, server-side only (API key never reaches browser/repo):
1. `/coins/categories/list` resolves the Solana Ecosystem category at runtime.
2. `/coins/markets` builds the universe and exclusion funnel (500 category rows → 294 eligible → 50 shortlisted → 10 excluded after detail → 40 scored).
3. Coin detail resolves categories and the Solana mint for the shortlist.
4. `/coins/{id}/tickers?depth=true` supplies spread, venue concentration and weaker-side 2% cost-to-move depth.
5. Solana token info/data supply holder distribution, total reserve, FDV and top-pool context.
The pipeline records generatedAt, funnel, coverage (40/40 at 100%, 0 partial errors), partial errors and methodology version (exit-door-v1.0.0), and writes normalized JSON + CSV. Attribution "Data provided by CoinGecko" sits beside the data in the dashboard, share card and footer.

## How Solana was used
Solana is the subject and the join key, not a label: every scored token carries a verified Solana mint and holder distribution, 38/40 carry a top-pool reserve (22/40 tokens had top-10 holders above 70%, median 74.1%).
We also tested the Solana exit directly with Jupiter sell quotes (quote only, no transaction): pair fixed by a published rule before quoting (24h volumes within 20%, largest volume-to-depth ratio gap) selected ZBCN (ratio 102×) vs GALA (1.32×). At the primary $10,000 size ZBCN quoted $9,905.75 USDC out at 1.40% price impact ($50,000 pre-declared stress test: $45,506.75, 9.41%), while GALA could not be fully routed on Solana at either size — its observed depth sits on centralized venues and its Solana reserve is only about $37.8k. We kept the contrary result: where the exit door is matters as much as how wide it looks. Full record: `docs/jupiter-quote-check.md`.

## Execution / how a judge runs it
README has setup, `.env.example`, CoinGecko/Solana sections, methodology and data limits; `npm test` passes 4/4. The live demo loads the committed 14/12 snapshot; the CSV in `data/snapshot.csv` matches it row for row.

## Still needed before submitting (owner approvals)
- [ ] Upload the 14/12 demo video once (GitHub Releases / YouTube / Loom) and insert the link.
- [ ] Solana wallet for possible USDC payout (provide/approve).
- [ ] Final submit on Superteam Earn before 06:59 16/12/2026 VN (explicit approval; recheck live deadline in the UI).
