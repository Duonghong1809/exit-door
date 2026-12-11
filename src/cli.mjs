#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { buildSnapshot, createCoinGeckoClient, snapshotToCsv } from './snapshot.mjs';
import { resolveCoinGeckoCredential } from './credential.mjs';

function argument(name, fallback) {
  const prefix = `--${name}=`;
  const found = process.argv.find(value => value.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
}

let apiKey;
try {
  apiKey = resolveCoinGeckoCredential();
} catch (error) {
  console.error(`CoinGecko credential unavailable: ${error.message}`);
  process.exit(2);
}
if (!apiKey) {
  console.error('Set COINGECKO_API_KEY server-side, or COINGECKO_CREDENTIAL_NAME for a registered Muse custom connector. No request was made.');
  process.exit(2);
}

const output = resolve(argument('output', 'data/snapshot.json'));
const csvOutput = resolve(argument('csv', 'data/snapshot.csv'));
const client = createCoinGeckoClient({
  apiKey,
  baseUrl: process.env.COINGECKO_API_BASE || undefined
});

const snapshot = await buildSnapshot({
  client,
  marketPages: Number(argument('pages', '2')),
  shortlistSize: Number(argument('shortlist', '50'))
});

await mkdir(dirname(output), { recursive: true });
await mkdir(dirname(csvOutput), { recursive: true });
await writeFile(output, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
await writeFile(csvOutput, snapshotToCsv(snapshot), 'utf8');

console.log(JSON.stringify({
  generatedAt: snapshot.generatedAt,
  methodologyVersion: snapshot.methodologyVersion,
  funnel: snapshot.universe.funnel,
  coverageSummary: snapshot.coverageSummary,
  headline: snapshot.headline,
  output,
  csvOutput
}, null, 2));
