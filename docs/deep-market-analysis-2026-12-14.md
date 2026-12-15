# Exit Door — deeper market analysis (121-token expanded sample, 14/12/2026)

All figures from `data/snapshot-expanded.json` (121 scored, selected sample, not all Solana).
Ratio = 24h volume / weaker-side 2% exit depth. Screening signal, not executable proceeds.

## 1. Venue concentration is the strongest correlate of a narrow exit
- Spearman correlation between venue HHI and volume-to-depth ratio: **+0.55** (strongest of all fields tested except the composite fragility score itself).
- HHI < 0.15 (37 tokens): median ratio **3.8x**, 22% over 10x, top venue median share 22%.
- HHI 0.3–0.5 (27 tokens): median ratio **25.8x**, 74% over 10x.
- HHI > 0.5 (23 tokens): median ratio **37.5x**, 78% over 10x, top venue median share 80%.
- Top venue holds >50% of observed ticker volume in **44/121 tokens (36%)**; >80% in 12/121. Median effective venues 4.4.
- Reading: where trading concentrates on one venue, the measured exit is far narrower relative to flow. Diversified venue presence coincides with deeper exits. Correlation, not proof of causation; venue shares use observed ticker volume (see data-quality limit below).

## 2. Volume quality: high turnover tokens have the narrowest exits
- Turnover = 24h volume / market cap. Spearman with log ratio **+0.37**.
- Turnover < 0.05 (24 tokens): median ratio 3.9x, 33% over 10x.
- Turnover 0.15–0.4 (38 tokens): median ratio 21.6x, 63% over 10x.
- Turnover > 0.4 (18 tokens, volume >40% of market cap per day): median ratio **36.1x**, 83% over 10x.
- Market-cap gradient matches: mcap <$5m (12 tokens) median ratio 65.8x, 92% over 10x, median exit $48k; $5–20m (48) 20.6x, 67%, $101k; $20–100m (46) 6.3x, 35%, $346k; >$100m (15) 4.1x, 33%, $4.27m. Spearman log mcap vs log ratio **−0.46**.
- Reading: the busiest-looking small tokens are exactly where flow most overstates exit capacity — consistent with churn/incentive or speculative volume rather than deep two-sided books. We cannot separate wash/incentive volume with this data.

## 3. Holder concentration is a separate risk, not the same risk
- Spearman holder top-10 % vs ratio: **−0.07** (none). Buckets: holder <50% median ratio 15.9x; 70–85% 6.5x; >85% 14.1x. No gradient.
- But levels are high: top-10 >70% in 68/121 (56%), median 73.6%.
- Combined fragility: ratio >10x AND holder >70% in **35/121 (29%)**; triple overlap ratio >10x + holder >70% + HHI >0.3 in **18/121 (15%)**. Ratio >20x with exit <$50k in 19/121 (16%).
- Reading: exit narrowness and holder concentration must be screened separately; a token can pass one and fail the other.

## 4. Categories and tails
- Pump.fun ecosystem (19 tokens): median ratio 27.0x, 84% over 10x, median exit $86k. AI Agents (12): 24.8x, 83%, $91k. Animal/memecoin-animal (10): 6.4x, 30%, $317k. Category tags overlap; small n.
- Exit capacity distribution: p10 $23.6k, p25 $76.7k, median $210k, p75 $1.13m, p90 $2.90m. Exit <$50k in 20/121; <$100k in 43/121 (36%); >$1m in 31/121.
- Worst tails (ratio, exit): ETCHY 4,367x ($645), SI 1,211x ($1,179), BATON 1,082x ($722), AGENC 982x ($1,716), FWOG 414x ($2,555). These are depth-measurement extremes: near-zero observed 2% depth against $0.8–2.8m volume. Treat as "no measurable exit at 2%", not literal proceeds.
- Price change: 24h change Spearman −0.12 (weak); only 3 tokens up >10% and 5 down >10% in sample, too few to conclude. Spread Spearman +0.48: wider median spread coincides with narrower exit, as expected mechanically.

## Data-quality limits (honest)
- Observed-vs-market volume: the ratio numerator is market-wide CoinGecko 24h volume, while depth (and venue shares) come only from observed clean tickers — scopes differ in both directions. Observed ticker volume summed across venues ($1,046m) exceeds headline volume ($657m); median observed/market ratio is 1.00 and observed exceeds market for 75/121 tokens, driven by a few anomalous venue tickers (e.g. one venue reporting multiples of headline volume for WIF/TRUMP). At the other end a few tokens are barely observed (AGENC observed $0.135m vs $1.68m market volume, 8%; ETCHY 28%), so their extreme ratios mean 'no measurable 2% exit in observed tickers', not literal proceeds. Venue-share aggregates are therefore NOT reported as market shares; per-token HHI is used only as a concentration index and may be inflated for affected tokens.
- DEX share of observed ticker volume is tiny at median (~0.2%) because CEX tickers dominate CoinGecko ticker lists for these tokens; this does not measure on-chain depth share. Solana reserve median $192k (113 tokens with reserve data).
- Selected sample: top-160 eligible by volume from 500 category rows; not the full Solana long tail. One snapshot; 24h flow vs point-in-time depth.
