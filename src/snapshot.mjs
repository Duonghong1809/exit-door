import { METHODOLOGY_VERSION, finiteNumber, scoreToken, summarizeTickers } from './scoring.mjs';

const DEFAULT_BASE_URL = 'https://pro-api.coingecko.com/api/v3';
const EXCLUDED_CATEGORY_TERMS = [
  'stablecoin',
  'wrapped',
  'liquid staking',
  'staked',
  'bridged',
  'tokenized stock',
  'tokenized commodity'
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function createCoinGeckoClient({
  apiKey,
  baseUrl = DEFAULT_BASE_URL,
  fetchImpl = globalThis.fetch,
  minIntervalMs = 130,
  maxRetries = 2
} = {}) {
  if (!apiKey) throw new Error('COINGECKO_API_KEY is required; no request was made.');
  if (typeof fetchImpl !== 'function') throw new Error('A fetch implementation is required.');

  let lastRequestAt = 0;
  let queue = Promise.resolve();

  async function request(path, params = {}) {
    const run = async () => {
      const waitMs = Math.max(0, minIntervalMs - (Date.now() - lastRequestAt));
      if (waitMs) await sleep(waitMs);

      const url = new URL(`${baseUrl.replace(/\/$/, '')}${path}`);
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.set(key, String(value));
        }
      }

      let lastError;
      for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
        lastRequestAt = Date.now();
        try {
          const response = await fetchImpl(url, {
            headers: {
              accept: 'application/json',
              'x-cg-pro-api-key': apiKey
            }
          });
          if (response.ok) return response.json();

          const retryable = response.status === 429 || response.status >= 500;
          lastError = new Error(`CoinGecko request failed (${response.status}) for ${path}`);
          if (!retryable || attempt === maxRetries) throw lastError;
          const retryAfter = Number(response.headers?.get?.('retry-after'));
          await sleep(Number.isFinite(retryAfter) ? retryAfter * 1000 : 500 * 2 ** attempt);
        } catch (error) {
          lastError = error;
          if (attempt === maxRetries || /request failed \(4/.test(error.message)) throw error;
          await sleep(500 * 2 ** attempt);
        }
      }
      throw lastError;
    };

    queue = queue.then(run, run);
    return queue;
  }

  return { request };
}

export function resolveSolanaCategory(categories = []) {
  const list = (Array.isArray(categories) ? categories : []).map(category => ({
    id: category?.category_id ?? category?.id ?? null,
    name: category?.name ?? null
  }));
  return list.find(category => {
    const id = String(category.id ?? '').toLowerCase();
    const name = String(category.name ?? '').toLowerCase();
    return id === 'solana-ecosystem' || name === 'solana ecosystem';
  }) ?? list.find(category => {
    const id = String(category.id ?? '').toLowerCase();
    const name = String(category.name ?? '').toLowerCase();
    return id.includes('solana') && id.includes('ecosystem') ||
      name.includes('solana') && name.includes('ecosystem');
  }) ?? null;
}

function isExcludedByCategory(detail) {
  const categories = Array.isArray(detail?.categories) ? detail.categories : [];
  return categories.some(category => {
    const normalized = String(category).toLowerCase();
    return EXCLUDED_CATEGORY_TERMS.some(term => normalized.includes(term));
  });
}

function tokenAttributes(payload) {
  return payload?.data?.attributes ?? payload?.attributes ?? null;
}

function normalizeTokenInfo(infoPayload, tokenPayload) {
  const info = tokenAttributes(infoPayload);
  const token = tokenAttributes(tokenPayload);
  if (!info && !token) return null;
  return {
    address: info?.address ?? token?.address ?? null,
    coingeckoCoinId: info?.coingecko_coin_id ?? token?.coingecko_coin_id ?? null,
    gtScore: finiteNumber(info?.gt_score),
    gtVerified: typeof info?.gt_verified === 'boolean' ? info.gt_verified : null,
    categories: Array.isArray(info?.categories) ? info.categories : [],
    holders: info?.holders ?? null,
    holderTop10Pct: finiteNumber(info?.holders?.distribution_percentage?.top_10),
    totalReserveUsd: finiteNumber(token?.total_reserve_in_usd),
    fdvUsd: finiteNumber(token?.fdv_usd),
    marketCapUsd: finiteNumber(token?.market_cap_usd),
    volume24hUsd: finiteNumber(token?.volume_usd?.h24),
    topPoolCount: Array.isArray(tokenPayload?.included)
      ? tokenPayload.included.filter(item => item?.type === 'pool').length
      : null
  };
}

async function mapWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  async function run() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, run));
  return results;
}

export async function buildSnapshot({
  client,
  asOf = new Date(),
  marketPages = 2,
  perPage = 250,
  shortlistSize = 50,
  minMarketCapUsd = 1_000_000,
  maxMarketCapUsd = 500_000_000,
  minVolume24hUsd = 50_000,
  minRankExclusive = 100,
  concurrency = 4
} = {}) {
  if (!client?.request) throw new Error('A CoinGecko client is required.');
  const generatedAt = new Date(asOf).toISOString();
  const categories = await client.request('/coins/categories/list');
  const solanaCategory = resolveSolanaCategory(categories);
  if (!solanaCategory?.id) {
    throw new Error('Could not resolve the Solana Ecosystem category from CoinGecko; no snapshot was fabricated.');
  }

  const marketRows = [];
  for (let page = 1; page <= marketPages; page += 1) {
    const rows = await client.request('/coins/markets', {
      vs_currency: 'usd',
      category: solanaCategory.id,
      order: 'market_cap_desc',
      per_page: perPage,
      page,
      sparkline: false,
      price_change_percentage: '24h,7d,30d'
    });
    if (!Array.isArray(rows)) throw new Error('CoinGecko markets response was not an array.');
    marketRows.push(...rows);
    if (rows.length < perPage) break;
  }

  const funnel = {
    categoryRows: marketRows.length,
    excludedRank: 0,
    excludedMarketCap: 0,
    excludedVolume: 0,
    excludedStale: 0,
    eligibleBeforeShortlist: 0,
    shortlisted: 0,
    excludedAfterDetail: 0,
    scored: 0,
    insufficientData: 0,
    partialErrors: 0
  };

  const eligible = [];
  for (const market of marketRows) {
    const rank = finiteNumber(market?.market_cap_rank);
    const marketCap = finiteNumber(market?.market_cap);
    const volume = finiteNumber(market?.total_volume);
    const updatedMs = Date.parse(market?.last_updated ?? '');

    if (rank !== null && rank <= minRankExclusive) {
      funnel.excludedRank += 1;
      continue;
    }
    if (marketCap === null || marketCap < minMarketCapUsd || marketCap > maxMarketCapUsd) {
      funnel.excludedMarketCap += 1;
      continue;
    }
    if (volume === null || volume < minVolume24hUsd) {
      funnel.excludedVolume += 1;
      continue;
    }
    if (Number.isFinite(updatedMs) && new Date(asOf).getTime() - updatedMs > 24 * 3_600_000) {
      funnel.excludedStale += 1;
      continue;
    }
    eligible.push(market);
  }

  funnel.eligibleBeforeShortlist = eligible.length;
  const shortlist = eligible
    .sort((a, b) => (finiteNumber(b.total_volume) ?? 0) - (finiteNumber(a.total_volume) ?? 0))
    .slice(0, shortlistSize);
  funnel.shortlisted = shortlist.length;

  const enriched = await mapWithConcurrency(shortlist, concurrency, async market => {
    const errors = [];
    let detail = null;
    let tickerSummary = summarizeTickers([], { asOf });
    let tokenInfo = null;

    try {
      detail = await client.request(`/coins/${encodeURIComponent(market.id)}`, {
        localization: false,
        tickers: false,
        market_data: false,
        community_data: false,
        developer_data: false,
        sparkline: false
      });
    } catch (error) {
      errors.push({ stage: 'coin-detail', message: error.message });
    }

    if (detail && isExcludedByCategory(detail)) {
      return { excluded: true, id: market.id, errors };
    }

    try {
      const tickerPayload = await client.request(`/coins/${encodeURIComponent(market.id)}/tickers`, {
        depth: true,
        order: 'volume_desc',
        page: 1
      });
      tickerSummary = summarizeTickers(tickerPayload?.tickers ?? [], { asOf });
    } catch (error) {
      errors.push({ stage: 'tickers', message: error.message });
    }

    const solanaMint = detail?.platforms?.solana || null;
    if (solanaMint) {
      const [infoResult, tokenResult] = await Promise.allSettled([
        client.request(`/onchain/networks/solana/tokens/${encodeURIComponent(solanaMint)}/info`),
        client.request(`/onchain/networks/solana/tokens/${encodeURIComponent(solanaMint)}`, {
          include: 'top_pools'
        })
      ]);
      if (infoResult.status === 'rejected') {
        errors.push({ stage: 'solana-token-info', message: infoResult.reason.message });
      }
      if (tokenResult.status === 'rejected') {
        errors.push({ stage: 'solana-token-data', message: tokenResult.reason.message });
      }
      tokenInfo = normalizeTokenInfo(
        infoResult.status === 'fulfilled' ? infoResult.value : null,
        tokenResult.status === 'fulfilled' ? tokenResult.value : null
      );
    }

    const score = scoreToken({ market, tickerSummary, tokenInfo, asOf });
    return {
      excluded: false,
      id: market.id,
      symbol: String(market.symbol ?? '').toUpperCase(),
      name: market.name,
      layer: solanaMint ? 'Solana listed' : 'Listed long tail',
      solanaMint,
      categories: Array.isArray(detail?.categories) ? detail.categories : [],
      market: {
        priceUsd: finiteNumber(market.current_price),
        marketCapUsd: finiteNumber(market.market_cap),
        marketCapRank: finiteNumber(market.market_cap_rank),
        fdvUsd: finiteNumber(market.fully_diluted_valuation),
        volume24hUsd: finiteNumber(market.total_volume),
        change24hPct: finiteNumber(market.price_change_percentage_24h_in_currency ?? market.price_change_percentage_24h),
        change7dPct: finiteNumber(market.price_change_percentage_7d_in_currency),
        change30dPct: finiteNumber(market.price_change_percentage_30d_in_currency),
        lastUpdated: market.last_updated ?? null
      },
      liquidity: tickerSummary,
      solana: tokenInfo,
      score,
      errors
    };
  });

  const tokens = enriched.filter(item => !item.excluded);
  funnel.excludedAfterDetail = enriched.length - tokens.length;
  funnel.scored = tokens.filter(token => token.score.coverage >= 60).length;
  funnel.insufficientData = tokens.length - funnel.scored;
  funnel.partialErrors = tokens.reduce((sum, token) => sum + token.errors.length, 0);

  tokens.sort((a, b) => (b.score.fragility ?? -1) - (a.score.fragility ?? -1));

  const coverageSummary = {
    enrichedTokens: tokens.length,
    scoredTokens: funnel.scored,
    insufficientDataTokens: funnel.insufficientData,
    depthTokens: tokens.filter(token => token.liquidity.exitCapacityUsd !== null).length,
    hhiTokens: tokens.filter(token => token.liquidity.hhi !== null).length,
    solanaMintTokens: tokens.filter(token => token.solanaMint).length,
    holderTokens: tokens.filter(token => token.score.holderTop10Pct !== null).length,
    reserveTokens: tokens.filter(token => token.solana?.totalReserveUsd !== null && token.solana?.totalReserveUsd !== undefined).length,
    tokensWithPartialErrors: tokens.filter(token => token.errors.length > 0).length,
    partialErrors: funnel.partialErrors
  };

  const scored = tokens.filter(token => token.score.coverage >= 60);
  const fragileMomentum = scored.filter(token => token.score.signal === 'Fragile momentum');
  const fragileMarketCap = fragileMomentum.reduce(
    (sum, token) => sum + (token.market.marketCapUsd ?? 0),
    0
  );
  const scoredMarketCap = scored.reduce(
    (sum, token) => sum + (token.market.marketCapUsd ?? 0),
    0
  );
  const volumeToExitDepth = scored
    .filter(token => token.market.volume24hUsd > 0 && token.liquidity.exitCapacityUsd > 0)
    .map(token => token.market.volume24hUsd / token.liquidity.exitCapacityUsd)
    .sort((a, b) => a - b);
  const medianVolumeToExitDepth = volumeToExitDepth.length
    ? volumeToExitDepth.length % 2 ? volumeToExitDepth[Math.floor(volumeToExitDepth.length / 2)] : (volumeToExitDepth[volumeToExitDepth.length / 2 - 1] + volumeToExitDepth[volumeToExitDepth.length / 2]) / 2
    : null;
  const totalVolume24hUsd = scored.reduce((sum, token) => sum + (token.market.volume24hUsd ?? 0), 0);
  const totalExitCapacityUsd = scored.reduce((sum, token) => sum + (token.liquidity.exitCapacityUsd ?? 0), 0);
  const narrowExit = scored.filter(token =>
    token.liquidity.exitCapacityUsd < 0.01 * token.market.volume24hUsd &&
    token.score.exitCapacityToMarketCap < 0.005
  );

  return {
    schemaVersion: 1,
    methodologyVersion: METHODOLOGY_VERSION,
    generatedAt,
    attribution: 'Data provided by CoinGecko',
    universe: {
      definition: `CoinGecko category resolved at runtime as ${solanaCategory.name} (${solanaCategory.id}); rank > ${minRankExclusive} when rank is present; market cap $${minMarketCapUsd.toLocaleString('en-US')}–$${maxMarketCapUsd.toLocaleString('en-US')}; 24h volume at least $${minVolume24hUsd.toLocaleString('en-US')}; top ${shortlistSize} eligible by volume enriched with ticker depth.`,
      category: solanaCategory,
      funnel
    },
    coverageSummary,
    headline: scored.length
      ? {
          fragileMomentumTokens: fragileMomentum.length,
          scoredTokens: scored.length,
          fragileMomentumMarketCapShare: scoredMarketCap > 0
            ? fragileMarketCap / scoredMarketCap
            : null,
          volumeToExitDepthOver10Tokens: volumeToExitDepth.filter(value => value > 10).length,
          medianVolumeToExitDepth,
          totalVolume24hUsd,
          totalExitCapacityUsd,
          aggregateExitDepthPerVolumeDollar: totalVolume24hUsd > 0 ? totalExitCapacityUsd / totalVolume24hUsd : null,
          narrowExitTokens: narrowExit.length,
          narrowExitSymbols: narrowExit.map(token => token.symbol),
          holderTop10Over70Tokens: scored.filter(token => token.score.holderTop10Pct > 70).length,
          note: 'Volume is a 24h flow and exit depth is an observed weaker-side 2% cost-to-move stock across clean tickers; their ratio compares trading intensity with the visible exit door, not executable sell proceeds. Universe is the top-volume enriched shortlist, not the whole Solana long tail.'
        }
      : null,
    limitations: [
      'Exit capacity sums the weaker 2% cost-to-move side across observed clean tickers; it is an observed-depth estimate, not guaranteed executable liquidity.',
      'HHI covers at most the first 100 tickers returned by CoinGecko for each coin.',
      'Missing components reduce coverage and are reweighted; tokens below 60% coverage are labelled Insufficient data.',
      'Holder distribution is beta data and includes all wallet types.',
      'This snapshot is analytics, not investment advice.'
    ],
    tokens
  };
}

function csvCell(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function snapshotToCsv(snapshot) {
  const headers = [
    'generated_at',
    'methodology_version',
    'id',
    'symbol',
    'name',
    'layer',
    'solana_mint',
    'signal',
    'momentum',
    'fragility',
    'coverage',
    'market_cap_usd',
    'volume_24h_usd',
    'exit_capacity_usd',
    'exit_capacity_to_market_cap',
    'venue_hhi',
    'median_spread_pct',
    'holder_top_10_pct',
    'total_reserve_usd'
  ];
  const rows = (snapshot.tokens ?? []).map(token => [
    snapshot.generatedAt,
    snapshot.methodologyVersion,
    token.id,
    token.symbol,
    token.name,
    token.layer,
    token.solanaMint,
    token.score.signal,
    token.score.momentum,
    token.score.fragility,
    token.score.coverage,
    token.market.marketCapUsd,
    token.market.volume24hUsd,
    token.liquidity.exitCapacityUsd,
    token.score.exitCapacityToMarketCap,
    token.liquidity.hhi,
    token.liquidity.medianSpreadPct,
    token.score.holderTop10Pct,
    token.solana?.totalReserveUsd
  ]);
  return [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\n') + '\n';
}
