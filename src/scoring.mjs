export const METHODOLOGY_VERSION = 'exit-door-v1.0.0';

export const SCORE_WEIGHTS = Object.freeze({
  exitCapacity: 25,
  concentration: 20,
  spread: 15,
  turnover: 10,
  fdvOverhang: 10,
  volatility: 10,
  holders: 5,
  freshness: 5
});

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));

export function finiteNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function median(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function logScore(value, low, high) {
  const number = finiteNumber(value);
  if (number === null || number <= 0) return null;
  return clamp(((Math.log10(number) - Math.log10(low)) / (Math.log10(high) - Math.log10(low))) * 100);
}

function inverseLogScore(value, good, bad) {
  const number = finiteNumber(value);
  if (number === null || number < 0) return null;
  if (number <= good) return 100;
  return clamp(100 - ((Math.log10(number) - Math.log10(good)) / (Math.log10(bad) - Math.log10(good))) * 100);
}

export function summarizeTickers(tickers = [], { asOf = new Date(), maxAgeHours = 24 } = {}) {
  const asOfMs = new Date(asOf).getTime();
  const clean = [];
  let excludedAnomaly = 0;
  let excludedStale = 0;
  let excludedOld = 0;

  for (const ticker of Array.isArray(tickers) ? tickers : []) {
    if (ticker?.is_anomaly) {
      excludedAnomaly += 1;
      continue;
    }
    if (ticker?.is_stale) {
      excludedStale += 1;
      continue;
    }
    const tradedAt = Date.parse(ticker?.last_traded_at ?? ticker?.timestamp ?? '');
    if (Number.isFinite(tradedAt) && Number.isFinite(asOfMs) && asOfMs - tradedAt > maxAgeHours * 3_600_000) {
      excludedOld += 1;
      continue;
    }
    clean.push(ticker);
  }

  const venueVolume = new Map();
  const spreads = [];
  let observedVolumeUsd = 0;
  let incentiveVolumeUsd = 0;
  let exitCapacityUsd = 0;
  let depthTickerCount = 0;
  let newestTradeAt = null;

  for (const ticker of clean) {
    const volumeUsd = finiteNumber(ticker?.converted_volume?.usd);
    if (volumeUsd !== null && volumeUsd > 0) {
      const venue = ticker?.market?.identifier || ticker?.market?.name || 'unknown';
      venueVolume.set(venue, (venueVolume.get(venue) ?? 0) + volumeUsd);
      observedVolumeUsd += volumeUsd;
      if (ticker?.market?.has_trading_incentive) incentiveVolumeUsd += volumeUsd;
    }

    const spread = finiteNumber(ticker?.bid_ask_spread_percentage);
    if (spread !== null && spread >= 0 && spread <= 100) spreads.push(spread);

    const up = finiteNumber(ticker?.cost_to_move_up_usd);
    const down = finiteNumber(ticker?.cost_to_move_down_usd);
    const twoSidedDepth = [up, down].filter(value => value !== null && value > 0);
    if (twoSidedDepth.length) {
      // The weaker side is the conservative per-venue estimate. Summing venues
      // gives observed capacity, not a guaranteed executable amount.
      exitCapacityUsd += Math.min(...twoSidedDepth);
      depthTickerCount += 1;
    }

    const tradedAt = Date.parse(ticker?.last_traded_at ?? ticker?.timestamp ?? '');
    if (Number.isFinite(tradedAt) && (newestTradeAt === null || tradedAt > newestTradeAt)) {
      newestTradeAt = tradedAt;
    }
  }

  const venueShares = observedVolumeUsd > 0
    ? [...venueVolume.entries()]
        .map(([venue, volumeUsd]) => ({ venue, volumeUsd, share: volumeUsd / observedVolumeUsd }))
        .sort((a, b) => b.share - a.share)
    : [];
  const hhi = venueShares.length
    ? venueShares.reduce((sum, item) => sum + item.share ** 2, 0)
    : null;

  return {
    tickerCount: Array.isArray(tickers) ? tickers.length : 0,
    cleanTickerCount: clean.length,
    excludedAnomaly,
    excludedStale,
    excludedOld,
    observedVolumeUsd: observedVolumeUsd || null,
    incentiveVolumeShare: observedVolumeUsd > 0 ? incentiveVolumeUsd / observedVolumeUsd : null,
    venueCount: venueShares.length,
    venueShares,
    hhi,
    effectiveVenues: hhi ? 1 / hhi : null,
    topVenueShare: venueShares[0]?.share ?? null,
    top3VenueShare: venueShares.length
      ? venueShares.slice(0, 3).reduce((sum, item) => sum + item.share, 0)
      : null,
    medianSpreadPct: median(spreads),
    exitCapacityUsd: depthTickerCount ? exitCapacityUsd : null,
    depthTickerCount,
    depthCoverage: clean.length ? depthTickerCount / clean.length : null,
    newestTradeAt: newestTradeAt ? new Date(newestTradeAt).toISOString() : null
  };
}

function turnoverScore(turnover) {
  const value = finiteNumber(turnover);
  if (value === null || value < 0) return null;
  if (value === 0) return 0;
  // Healthy activity peaks around 3%-30% of market cap per day. Extremely
  // high turnover is treated as churn/manipulation risk, not pure strength.
  if (value < 0.03) return clamp(35 + (Math.log10(value / 0.001) / Math.log10(30)) * 65);
  if (value <= 0.3) return 100;
  return clamp(100 - Math.log10(value / 0.3) * 70);
}

function momentumScore(market, turnover) {
  const changes = [
    [finiteNumber(market?.price_change_percentage_24h_in_currency ?? market?.price_change_percentage_24h), 0.3],
    [finiteNumber(market?.price_change_percentage_7d_in_currency), 0.4],
    [finiteNumber(market?.price_change_percentage_30d_in_currency), 0.3]
  ].filter(([value]) => value !== null);
  if (!changes.length) return null;
  const weight = changes.reduce((sum, [, itemWeight]) => sum + itemWeight, 0);
  const trend = changes.reduce(
    (sum, [value, itemWeight]) => sum + Math.tanh(value / 35) * itemWeight,
    0
  ) / weight;
  const activity = turnoverScore(turnover);
  const activityAdjustment = activity === null ? 0 : (activity - 60) * 0.12;
  return Math.round(clamp(50 + trend * 42 + activityAdjustment));
}

export function scoreToken({ market, tickerSummary, tokenInfo, asOf = new Date() }) {
  const marketCap = finiteNumber(market?.market_cap);
  const fdv = finiteNumber(market?.fully_diluted_valuation);
  const volume24h = finiteNumber(market?.total_volume);
  const turnover = marketCap > 0 && volume24h !== null ? volume24h / marketCap : null;
  const exitCapacity = finiteNumber(tickerSummary?.exitCapacityUsd);
  const exitCapacityToMarketCap = marketCap > 0 && exitCapacity !== null
    ? exitCapacity / marketCap
    : null;

  const absoluteExit = logScore(exitCapacity, 5_000, 2_000_000);
  const relativeExit = logScore(exitCapacityToMarketCap, 0.0005, 0.02);
  const exitCapacityScore = absoluteExit === null
    ? null
    : relativeExit === null
      ? absoluteExit
      : absoluteExit * 0.55 + relativeExit * 0.45;

  const hhi = finiteNumber(tickerSummary?.hhi);
  const holderTop10 = finiteNumber(
    tokenInfo?.holders?.distribution_percentage?.top_10 ?? tokenInfo?.holderTop10Pct
  );
  const lastUpdatedMs = Date.parse(market?.last_updated ?? '');
  const ageHours = Number.isFinite(lastUpdatedMs)
    ? Math.max(0, (new Date(asOf).getTime() - lastUpdatedMs) / 3_600_000)
    : null;
  const freshnessScore = ageHours === null
    ? null
    : clamp(100 - Math.max(0, ageHours - 1) * 4) * (0.65 + 0.35 * (tickerSummary?.depthCoverage ?? 0));

  const change7d = finiteNumber(market?.price_change_percentage_7d_in_currency);
  const change30d = finiteNumber(market?.price_change_percentage_30d_in_currency);
  const volatilityInput = [change7d, change30d]
    .filter(value => value !== null)
    .map(value => Math.abs(value));
  const volatilityScore = volatilityInput.length
    ? inverseLogScore(Math.max(...volatilityInput), 10, 150)
    : null;

  const components = {
    exitCapacity: exitCapacityScore,
    concentration: hhi === null ? null : clamp((1 - hhi) * 100),
    spread: inverseLogScore(tickerSummary?.medianSpreadPct, 0.1, 2),
    turnover: turnoverScore(turnover),
    fdvOverhang: marketCap > 0 && fdv > 0 ? clamp((marketCap / fdv) * 100) : null,
    volatility: volatilityScore,
    holders: holderTop10 === null ? null : clamp(100 - holderTop10),
    freshness: freshnessScore
  };

  let availableWeight = 0;
  let weightedScore = 0;
  for (const [name, weight] of Object.entries(SCORE_WEIGHTS)) {
    const value = components[name];
    if (value !== null && Number.isFinite(value)) {
      availableWeight += weight;
      weightedScore += value * weight;
    }
  }

  const coverage = availableWeight;
  const resilience = availableWeight ? weightedScore / availableWeight : null;
  const fragility = resilience === null ? null : Math.round(clamp(100 - resilience));
  const momentum = momentumScore(market, turnover);

  let signal = 'Insufficient data';
  if (coverage >= 60 && fragility !== null && momentum !== null) {
    if (fragility >= 75 && momentum >= 65) signal = 'Fragile momentum';
    else if (fragility >= 70) signal = 'Liquidity illusion';
    else if (fragility <= 45) signal = 'Quiet resilience';
    else signal = 'Watch';
  }

  return {
    methodologyVersion: METHODOLOGY_VERSION,
    momentum,
    fragility,
    resilience: resilience === null ? null : Math.round(resilience),
    coverage,
    signal,
    turnover,
    exitCapacityToMarketCap,
    holderTop10Pct: holderTop10,
    components: Object.fromEntries(
      Object.entries(components).map(([name, value]) => [
        name,
        value === null ? null : Math.round(value)
      ])
    )
  };
}
