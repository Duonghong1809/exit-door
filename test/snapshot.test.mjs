import assert from 'node:assert/strict';
import test from 'node:test';
import { scoreToken, summarizeTickers } from '../src/scoring.mjs';
import { buildSnapshot, resolveSolanaCategory, snapshotToCsv } from '../src/snapshot.mjs';

const asOf = new Date('2026-12-05T07:00:00Z');

test('ticker summary excludes anomaly/stale rows and uses weaker depth side', () => {
  const summary = summarizeTickers([
    {
      market: { identifier: 'venue-a' },
      converted_volume: { usd: 700_000 },
      bid_ask_spread_percentage: 0.4,
      cost_to_move_up_usd: 20_000,
      cost_to_move_down_usd: 12_000,
      last_traded_at: '2026-12-05T06:55:00Z'
    },
    {
      market: { identifier: 'venue-b', has_trading_incentive: true },
      converted_volume: { usd: 300_000 },
      bid_ask_spread_percentage: 1.2,
      cost_to_move_up_usd: 5_000,
      cost_to_move_down_usd: 9_000,
      last_traded_at: '2026-12-05T06:50:00Z'
    },
    {
      is_anomaly: true,
      market: { identifier: 'bad' },
      converted_volume: { usd: 99_000_000 },
      cost_to_move_down_usd: 99_000_000
    },
    {
      is_stale: true,
      market: { identifier: 'old' },
      converted_volume: { usd: 88_000_000 },
      cost_to_move_down_usd: 88_000_000
    }
  ], { asOf });

  assert.equal(summary.cleanTickerCount, 2);
  assert.equal(summary.excludedAnomaly, 1);
  assert.equal(summary.excludedStale, 1);
  assert.equal(summary.exitCapacityUsd, 17_000);
  assert.equal(summary.hhi, 0.58);
  assert.equal(summary.medianSpreadPct, 0.8);
  assert.equal(summary.incentiveVolumeShare, 0.3);
});

test('missing holder data reduces coverage instead of becoming zero', () => {
  const score = scoreToken({
    asOf,
    market: {
      market_cap: 10_000_000,
      fully_diluted_valuation: 20_000_000,
      total_volume: 500_000,
      price_change_percentage_24h_in_currency: 8,
      price_change_percentage_7d_in_currency: 20,
      price_change_percentage_30d_in_currency: 35,
      last_updated: '2026-12-05T06:59:00Z'
    },
    tickerSummary: {
      exitCapacityUsd: 15_000,
      hhi: 0.62,
      medianSpreadPct: 1.4,
      depthCoverage: 0.8
    },
    tokenInfo: null
  });

  assert.equal(score.coverage, 95);
  assert.equal(score.components.holders, null);
  assert.ok(score.fragility > 50);
  assert.ok(score.momentum > 50);
});

test('Solana category is resolved by name/id, not assumed', () => {
  assert.deepEqual(
    resolveSolanaCategory([
      { category_id: 'meme-token', name: 'Meme' },
      { category_id: 'solana-ecosystem', name: 'Solana Ecosystem' }
    ]),
    { id: 'solana-ecosystem', name: 'Solana Ecosystem' }
  );
  assert.equal(resolveSolanaCategory([{ id: 'meme-token', name: 'Meme' }]), null);
});

test('snapshot builder records funnel, partial errors and never serializes the key', async () => {
  const calls = [];
  const client = {
    async request(path, params = {}) {
      calls.push({ path, params });
      if (path === '/coins/categories/list') {
        return [{ category_id: 'solana-ecosystem', name: 'Solana Ecosystem' }];
      }
      if (path === '/coins/markets') {
        return [
          {
            id: 'fixture-token',
            symbol: 'fix',
            name: 'Fixture Token',
            market_cap_rank: 500,
            market_cap: 12_000_000,
            fully_diluted_valuation: 30_000_000,
            total_volume: 900_000,
            current_price: 0.12,
            price_change_percentage_24h_in_currency: 9,
            price_change_percentage_7d_in_currency: 24,
            price_change_percentage_30d_in_currency: 40,
            last_updated: '2026-12-05T06:59:00Z'
          },
          {
            id: 'too-large',
            symbol: 'big',
            name: 'Too Large',
            market_cap_rank: 20,
            market_cap: 900_000_000,
            total_volume: 10_000_000,
            last_updated: '2026-12-05T06:59:00Z'
          }
        ];
      }
      if (path === '/coins/fixture-token') {
        return {
          categories: ['Solana Ecosystem'],
          platforms: { solana: 'FixtureMint1111111111111111111111111111111' }
        };
      }
      if (path === '/coins/fixture-token/tickers') {
        return {
          tickers: [{
            market: { identifier: 'venue-a' },
            converted_volume: { usd: 900_000 },
            bid_ask_spread_percentage: 1.8,
            cost_to_move_up_usd: 8_000,
            cost_to_move_down_usd: 6_000,
            last_traded_at: '2026-12-05T06:58:00Z'
          }]
        };
      }
      if (path.endsWith('/info')) {
        return {
          data: {
            attributes: {
              address: 'FixtureMint1111111111111111111111111111111',
              coingecko_coin_id: 'fixture-token',
              holders: { distribution_percentage: { top_10: '48.5' } }
            }
          }
        };
      }
      if (path.includes('/onchain/networks/solana/tokens/')) {
        throw new Error('fixture token-data unavailable');
      }
      throw new Error(`Unexpected fixture path ${path}`);
    }
  };

  const snapshot = await buildSnapshot({ client, asOf, marketPages: 1, shortlistSize: 10 });
  assert.equal(snapshot.universe.funnel.categoryRows, 2);
  assert.equal(snapshot.universe.funnel.excludedRank, 1);
  assert.equal(snapshot.tokens.length, 1);
  assert.equal(snapshot.tokens[0].layer, 'Solana listed');
  assert.equal(snapshot.tokens[0].score.holderTop10Pct, 48.5);
  assert.equal(snapshot.tokens[0].errors[0].stage, 'solana-token-data');
  assert.equal(snapshot.coverageSummary.depthTokens, 1);
  assert.equal(snapshot.coverageSummary.holderTokens, 1);
  assert.equal(snapshot.coverageSummary.tokensWithPartialErrors, 1);
  assert.ok(calls.some(call => call.path === '/coins/fixture-token/tickers' && call.params.depth === true));
  assert.equal(JSON.stringify(snapshot).includes('secret-test-key'), false);
  assert.match(snapshotToCsv(snapshot), /Fixture Token/);
});
