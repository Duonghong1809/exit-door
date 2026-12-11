# Exit Door — draft submission answers (prepared 08/12/2026)

Deadline (CoinGecko email 08/12/2026): submissions close 15 December 2026, 23:59 UTC
= 06:59 16/12/2026 Vietnam time, on Superteam Earn. One project, one track.
Required: live project link, public GitHub repo, demo video up to 3 minutes,
short answers on how CoinGecko and Solana were used.
Judging: usefulness, CoinGecko data at work, execution (judge can run it from README),
Solana integration, design and demo.

> Numbers below are from the verified 05/12/2026 snapshot. Replace with the
> 14/12/2026 refilter figures before submitting; do not submit stale numbers
> if the fresh snapshot changes them.

## One-line pitch
Exit Door answers one question for Solana long-tail tokens: high volume — but can you actually leave?

## What it does / usefulness
Market cap says what a token is worth on paper; it does not say whether holders can exit.
Exit Door scores 32 heavily traded Solana-ecosystem tokens (rank > 100, $1m–$500m market cap,
≥ $50k 24h volume) on momentum vs fragility: weaker-side 2% exit depth, venue concentration (HHI),
spread, pool reserve and holder concentration. In the 05/12 snapshot, 19 of 32 tokens moved more
than 10× their observed 2% exit depth in 24 hours (median 11.9×; $956.6m volume vs $80.9m exit depth).
A trader, researcher or writer can use the ranking table, token drill-down, share card and CSV
every week to see which exits widened or narrowed. Analytics only, not investment advice;
limits are stated in the README (volume is a 24h flow, depth is a point-in-time stock).

## How CoinGecko was used
CoinGecko data drives the whole product, server-side only (API key never reaches browser/repo):
1. `/coins/categories/list` resolves the Solana Ecosystem category at runtime.
2. `/coins/markets` builds the universe and exclusion funnel (500 category rows → 332 eligible → 50 shortlisted → 32 scored).
3. Coin detail resolves categories and the Solana mint for the shortlist.
4. `/coins/{id}/tickers?depth=true` supplies spread, venue concentration and weaker-side 2% cost-to-move depth.
5. Solana token info/data supply holder distribution, total reserve, FDV and top-pool context.
The pipeline records generatedAt, funnel, coverage (32/32, 0 partial errors), partial errors and
methodology version (exit-door-v1.0.0), and writes normalized JSON + CSV. Attribution
"Data provided by CoinGecko" sits beside the data in the dashboard, share card and footer.

## How Solana was used
Solana is the subject and the join key, not a label: every scored token carries a verified Solana
mint, holder distribution and top-pool reserve. The product resolves Solana mints, joins listed
coins to Solana pools, scores Solana onchain-only pools separately, and shows pool reserve, age,
churn, FDV/reserve and holder concentration (17/32 tokens had top-10 holders above 70%, median 71.3%).

## Execution / how a judge runs it
README has setup, `.env.example`, CoinGecko/Solana sections, methodology and data limits;
`npm test` passes 4/4. Live link, public repo URL and video URL to be inserted after approval.

## Still needed before submitting (approvals)
- [ ] Public GitHub repo (approval)
- [ ] Live demo publish (approval)
- [ ] Demo video ≤ 3 min per docs/video-script.md, with 14/12 numbers (approval to publish)
- [ ] Solana wallet for possible USDC payout (provide/approve)
- [ ] Fresh snapshot 09:00 14/12/2026 VN, then update numbers here, README, share card, video
- [ ] Final submit on Superteam Earn before 06:59 16/12/2026 VN (explicit approval)
