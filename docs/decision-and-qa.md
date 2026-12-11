# Decision, scoring and adversarial QA

Date prepared: 05/12/2026. Deadline used for planning: 06:59 16/12/2026 Vietnam time. API-key claim deadline: 06:59 13/12/2026 Vietnam time.

## Two directions considered

### A. Exit Door / TailRisk Radar — selected

Question: how much Solana long-tail value can actually exit before liquidity breaks?

Strengths:
- Original, memorable insight: “High volume does not mean you can leave.”
- Uses at least three CoinGecko layers: markets, ticker depth/concentration, Solana pools/holders.
- Useful weekly for traders, researchers and writers.
- Share card, CSV and drill-down can stand outside the dashboard.
- Methodology can be audited; uncertainty and exclusions are visible.

Weaknesses:
- Exit-capacity model must be explained carefully; 2% depth is an estimate, not a guaranteed executable amount.
- Ticker depth/holder coverage on real long-tail assets is unknown until API access is approved.
- HHI may only cover observed tickers; must label the denominator.

### B. Solana Rotation & Cohort Observatory — reserve

Question: which Solana narratives are gaining share, and how do new pools survive by cohort?

Strengths:
- Solana relevance is obvious.
- Category rotation is visual and familiar.

Weaknesses:
- Closer to organizer prompts and generic trending dashboards.
- Category overlap can double-count.
- True survival needs historical snapshots; a short build window can mostly prove a cross-section, not long-run survival.
- Less distinctive against public rivals already doing daily recap/trending and 3D onchain exploration.

## Self-score against judge criteria

Scores are planning estimates for the concept + mock prototype, not a prediction.

| Criterion | A. Exit Door | B. Rotation/Cohort | Reason |
|---|---:|---:|---|
| Usefulness | 18/20 | 14/20 | A answers a recurring decision; B is more descriptive |
| CoinGecko data at work | 18/20 | 15/20 | A combines markets, depth and onchain pools |
| Execution | 11/15 | 12/15 | B is simpler; A needs real-data validation |
| Solana integration | 9/10 | 10/10 | Both meaningful; B is more obviously Solana-native |
| Design/demo | 8/10 | 7/10 | A has a sharper 5-second headline |
| Original insight/shareability | 22/25 | 14/25 | A has a named metric and surprising claim |
| **Total** | **86/100** | **72/100** | A is clearly stronger if real data supports it |

Gate: if real coverage is poor or the headline finding disappears, do not force A. Re-score with live data before submission.

## Adversarial QA

### Why this could lose

1. **Mock is not submittable.** Organizers explicitly reject mock-ups without a working build and fabricated results.
2. **Headline may not survive real data.** The 62% mock finding must never be reused as a real claim.
3. **Coverage risk.** Cost-to-move depth, holder data and Solana joins may be sparse or inconsistent.
4. **Model risk.** Exit capacity can be misunderstood as guaranteed liquidity or investment advice.
5. **Rival risk.** Public rivals already include a sophisticated 3D onchain explorer and a daily recap generator; generic execution will look weak.
6. **Key-handling risk.** A static frontend with an embedded key could leak it and be disqualified.
7. **Deadline/eligibility risk.** Exact closing time should be rechecked on the live UI; Vietnam is not on CoinGecko's excluded list found during research, but terms can change.
8. **Payout risk.** KYC, wallet and tax handling for USDC are not fully public.

### Improvements before deadline

- Claim key only after approval; verify `/key`, endpoint access and coverage on day one.
- Build server proxy + snapshot cache; keep key server-side.
- Publish universe funnel, coverage, timestamp, scoring version and limitations beside every headline.
- Validate exit-capacity/HHI on a manually inspected token sample.
- Add share card + CSV generated from the same snapshot.
- Test live demo, README setup, mobile, keyboard and error states.
- Film one story: finding → evidence → token drill-down → methodology → weekly use.

## Prototype QA performed

- Static files created locally; no account/API key/network submission.
- JavaScript syntax check passed (`node --check prototype/app.js`).
- HTML structure/anchor/local-reference/mock-labelling check passed.
- Local HTTP smoke test passed for `/`, `styles.css` and `app.js`.
- Headless Chromium screenshot was attempted but the local browser refused startup under its WebGL domain policy, so pixel-level desktop/mobile screenshot QA remains outstanding.
- Interactive filters, sorting, quadrant selection, detail panel, state previews and copy-headline flow implemented.
- Server-side snapshot pipeline implemented in `src/`; `npm test` passes 4 fixture tests covering anomaly/stale exclusion, weaker-side depth, HHI, missing-holder coverage, runtime category resolution, partial errors, CSV and absence of a test key from serialized output.
- CLI without `COINGECKO_API_KEY` exits before any request; no account/API key was created or used.
- Mock banner and fictional token names prevent accidental presentation as live data.
- Responsive breakpoints, focus-visible styling, skip link, table caption, aria labels and reduced-motion support included.
- Remaining visual QA: screenshot at desktop/mobile once a browser renderer is available; check overflow, contrast and sticky detail panel.

## Status correction — 05/12/2026

Superteam profile and CoinGecko Analyst claim are now done and the API-key
email has been received. The historical statements above about no account/key
describe the earlier prototype phase only. A verified live snapshot is still
pending because direct raw-key egress from Muse was Sentinel-blocked;
see `docs/data-pipeline.md`.
