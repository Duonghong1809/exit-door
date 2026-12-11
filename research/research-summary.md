# Research summary

## Verified brief

- Track: turn market data into dashboards, research tools, embeds, reports or data stories about Solana. “The bar is insight.”
- Judge criteria: usefulness, CoinGecko data at work, execution from README, meaningful Solana integration, design/demo; track lens is original/accurate insight and shareability.
- Deliverables: live app/demo, public GitHub repo, video up to 3 minutes, README with setup + `.env.example`, “How CoinGecko API is used”, “How Solana is used”, 2–4 screenshots/GIFs, CoinGecko attribution.
- Mock-ups/concepts without a working build, leaked keys and fabricated results are not considered.
- Eligibility is worldwide subject to Superteam/CoinGecko regional rules; Vietnam was not on the CoinGecko excluded-country list found on 05/12/2026.
- Complimentary Analyst access claim deadline: 23:59 UTC 12/12/2026 = 06:59 13/12/2026 Vietnam time.
- Planning submission deadline: 23:59 UTC 15/12/2026 = 06:59 16/12/2026 Vietnam time; recheck live UI.

Sources:
- https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/
- https://superteam.fun/earn/hackathon/long-tail
- https://support.coingecko.com/hc/en-us/articles/51759637961881-Excluded-Countries-List
- https://docs.coingecko.com/reference/endpoint-overview

## Rival pattern

Public rivals found during research include a sophisticated 3D Solana onchain explorer and a daily recap generator. Winning pattern inferred: one original question answered in five seconds, longitudinal/cohort or derived metric, transparent methodology, specific weekly user, shareable artifact, and a single-story demo. Generic trending/gainers dashboards and paraphrased daily recaps are likely to lose.

## Data design

Selected direction uses CoinGecko markets for universe, tickers with depth for exit capacity/HHI/spread, coin/category data for Solana mint resolution, and onchain Solana pools/token info for reserve/holders. API key must remain server-side. Mock provider uses fictional tokens and the same conceptual schema.

Detailed design: `~/workspace/opportunities/superteam-long-tail-data-insight-design-2026-12-05.md`.
