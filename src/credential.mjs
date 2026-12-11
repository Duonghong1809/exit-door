import { execFileSync } from 'node:child_process';

/**
 * In Muse, a registered custom-connector credential is represented only by an
 * hsurr:* surrogate. Sentinel swaps it for the real key on approved egress to
 * the registered CoinGecko host. The real key never enters this process,
 * argv, logs, the repo, or snapshot output.
 */
export function resolveCoinGeckoCredential(env = process.env) {
  if (env.COINGECKO_API_KEY) return env.COINGECKO_API_KEY;
  const credentialName = env.COINGECKO_CREDENTIAL_NAME;
  if (!credentialName) return null;

  const helper = env.MUSE_DYNAMIC_CREDENTIALS_HELPER
    || '/opt/muse/skills/custom-connector-setup/bin/dynamic_credentials.py';
  const script = [
    'import json,sys',
    'sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")',
    'from dynamic_credentials import dynamic_credential_entry',
    'entry = dynamic_credential_entry(sys.argv[1])',
    'print(json.dumps({"surrogate": entry["surrogate"], "placement": entry.get("placement")}))'
  ].join('\n');
  const output = execFileSync('python3', ['-c', script, credentialName], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const { surrogate, placement } = JSON.parse(output);
  if (!String(surrogate).startsWith('hsurr:')) {
    throw new Error('Credential helper did not return a surrogate.');
  }
  if (placement?.custom_header !== 'x-cg-pro-api-key') {
    throw new Error('CoinGecko credential placement must be custom_header:x-cg-pro-api-key.');
  }
  return surrogate;
}
