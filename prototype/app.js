const mockTokens = [
  { id:'harbor', name:'Harbor Mock', symbol:'HBRM', layer:'Solana listed', signal:'Fragile momentum', fragility:91, momentum:88, exitCapacity:4200, hhi:.68, coverage:92, spread:2.8, reserve:38000, holderTop10:57, turnover:.42, fdvOverhang:.81 },
  { id:'cinder', name:'Cinder Mock', symbol:'CNDM', layer:'Solana onchain', signal:'Liquidity illusion', fragility:86, momentum:74, exitCapacity:6100, hhi:.61, coverage:84, spread:2.1, reserve:52000, holderTop10:49, turnover:.55, fdvOverhang:.76 },
  { id:'velvet', name:'Velvet Mock', symbol:'VLVM', layer:'Listed long tail', signal:'Fragile momentum', fragility:82, momentum:81, exitCapacity:9800, hhi:.54, coverage:88, spread:1.7, reserve:76000, holderTop10:44, turnover:.31, fdvOverhang:.69 },
  { id:'orbit', name:'Orbit Mock', symbol:'ORBM', layer:'Solana listed', signal:'Watch', fragility:67, momentum:63, exitCapacity:16400, hhi:.42, coverage:90, spread:1.1, reserve:128000, holderTop10:38, turnover:.18, fdvOverhang:.52 },
  { id:'meadow', name:'Meadow Mock', symbol:'MDWM', layer:'Solana onchain', signal:'Watch', fragility:61, momentum:47, exitCapacity:21900, hhi:.39, coverage:79, spread:.9, reserve:164000, holderTop10:35, turnover:.11, fdvOverhang:.47 },
  { id:'quartz', name:'Quartz Mock', symbol:'QRTM', layer:'Listed long tail', signal:'Quiet resilience', fragility:34, momentum:58, exitCapacity:68400, hhi:.18, coverage:94, spread:.32, reserve:510000, holderTop10:24, turnover:.09, fdvOverhang:.28 },
  { id:'willow', name:'Willow Mock', symbol:'WLWM', layer:'Solana listed', signal:'Quiet resilience', fragility:29, momentum:52, exitCapacity:84200, hhi:.16, coverage:91, spread:.27, reserve:640000, holderTop10:21, turnover:.07, fdvOverhang:.22 },
  { id:'tundra', name:'Tundra Mock', symbol:'TNDM', layer:'Solana onchain', signal:'Watch', fragility:58, momentum:36, exitCapacity:24700, hhi:.36, coverage:76, spread:.8, reserve:190000, holderTop10:33, turnover:.06, fdvOverhang:.41 },
  { id:'pixel', name:'Pixel Mock', symbol:'PXLM', layer:'Listed long tail', signal:'Liquidity illusion', fragility:78, momentum:69, exitCapacity:7600, hhi:.58, coverage:86, spread:1.9, reserve:69000, holderTop10:46, turnover:.48, fdvOverhang:.73 },
  { id:'saffron', name:'Saffron Mock', symbol:'SFRM', layer:'Solana listed', signal:'Watch', fragility:55, momentum:71, exitCapacity:31200, hhi:.31, coverage:89, spread:.64, reserve:238000, holderTop10:30, turnover:.16, fdvOverhang:.39 },
  { id:'basalt', name:'Basalt Mock', symbol:'BSLM', layer:'Solana onchain', signal:'Quiet resilience', fragility:38, momentum:44, exitCapacity:55900, hhi:.22, coverage:82, spread:.41, reserve:420000, holderTop10:27, turnover:.08, fdvOverhang:.31 },
  { id:'mirage', name:'Mirage Mock', symbol:'MRGM', layer:'Listed long tail', signal:'Fragile momentum', fragility:94, momentum:92, exitCapacity:2800, hhi:.74, coverage:81, spread:3.6, reserve:26000, holderTop10:63, turnover:.67, fdvOverhang:.88 }
];

let tokens = mockTokens;
let snapshotMeta = null;
const state = { selectedId: 'harbor' };
const rowsEl = document.querySelector('#token-rows');
const detailEl = document.querySelector('#detail');
const quadrantEl = document.querySelector('#quadrant');
const countEl = document.querySelector('#result-count');
const toastEl = document.querySelector('#toast');

const money = value => value === null || value === undefined || !Number.isFinite(Number(value))
  ? '—'
  : new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1
    }).format(Number(value));
const fixed = (value, digits = 2, suffix = '') => value === null || value === undefined || !Number.isFinite(Number(value))
  ? '—'
  : `${Number(value).toFixed(digits)}${suffix}`;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function signalClass(signal) {
  if (signal === 'Quiet resilience') return 'resilient';
  if (signal === 'Watch') return 'watch';
  return 'danger';
}

function filteredTokens() {
  const query = document.querySelector('#search').value.trim().toLowerCase();
  const layer = document.querySelector('#layer').value;
  const signal = document.querySelector('#signal').value;
  const sort = document.querySelector('#sort').value;
  const result = tokens.filter(token => {
    const matchesQuery = !query || `${token.name} ${token.symbol}`.toLowerCase().includes(query);
    return matchesQuery && (layer === 'all' || token.layer === layer) && (signal === 'all' || token.signal === signal);
  });
  const sorters = {
    fragility: (a,b) => (b.fragility ?? -1) - (a.fragility ?? -1),
    momentum: (a,b) => (b.momentum ?? -1) - (a.momentum ?? -1),
    exitCapacity: (a,b) => (a.exitCapacity ?? Infinity) - (b.exitCapacity ?? Infinity),
    coverage: (a,b) => (b.coverage ?? -1) - (a.coverage ?? -1)
  };
  return result.sort(sorters[sort]);
}

function renderQuadrant(list) {
  quadrantEl.innerHTML = `
    <span class="axis-label axis-y">Fragility ↑</span>
    <span class="axis-label axis-x">Momentum →</span>
    <span class="quadrant-label top-right">Exciting,<br>hard to leave</span>
    <span class="quadrant-label bottom-left">Quiet,<br>more resilient</span>`;
  list.filter(token => Number.isFinite(token.momentum) && Number.isFinite(token.fragility)).forEach(token => {
    const point = document.createElement('button');
    point.type = 'button';
    point.className = `plot-point ${signalClass(token.signal)}${token.id === state.selectedId ? ' selected' : ''}`;
    point.style.left = `${8 + token.momentum * .84}%`;
    point.style.bottom = `${8 + token.fragility * .84}%`;
    point.title = `${token.name}: momentum ${token.momentum}, fragility ${token.fragility}`;
    point.setAttribute('aria-label', `Inspect ${token.name}, momentum ${token.momentum}, fragility ${token.fragility}`);
    point.addEventListener('click', () => selectToken(token.id, true));
    quadrantEl.append(point);
  });
}

function renderRows(list) {
  rowsEl.innerHTML = '';
  if (!list.length) {
    rowsEl.innerHTML = '<tr><td colspan="7"><strong>No tokens match.</strong> Clear a filter to restore the universe.</td></tr>';
    return;
  }
  list.forEach(token => {
    const row = document.createElement('tr');
    row.className = token.id === state.selectedId ? 'selected' : '';
    row.innerHTML = `
      <td><button class="token-button" type="button"><strong>${escapeHtml(token.name)}</strong><span>${escapeHtml(token.symbol)} · ${escapeHtml(token.layer)}</span></button></td>
      <td><span class="signal ${signalClass(token.signal)}">${escapeHtml(token.signal)}</span></td>
      <td class="score">${fixed(token.fragility, 0)}</td>
      <td class="score">${fixed(token.momentum, 0)}</td>
      <td>${money(token.exitCapacity)}</td>
      <td>${fixed(token.hhi, 2)}</td>
      <td>${fixed(token.coverage, 0, '%')}</td>`;
    row.addEventListener('click', () => selectToken(token.id, false));
    rowsEl.append(row);
  });
}

function breakdown(token) {
  if (token.components) {
    return Object.entries(token.components)
      .filter(([, value]) => value !== null && value !== undefined)
      .map(([label, value]) => [label.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()), value]);
  }
  const resilience = 100 - token.fragility;
  return [
    ['Exit capacity', Math.max(4, Math.min(96, token.exitCapacity / 900))],
    ['Venue diversification', Math.round((1 - token.hhi) * 100)],
    ['Spread quality', Math.max(5, Math.round(100 - token.spread * 24))],
    ['Holder distribution', Math.max(5, 100 - token.holderTop10)],
    ['Overall resilience', resilience]
  ];
}

function renderDetail(token) {
  if (!token) {
    detailEl.innerHTML = '<h3 id="detail-title">No token selected</h3><p class="detail-meta">Adjust the filters to inspect a token.</p>';
    return;
  }
  detailEl.innerHTML = `
    <p class="card-kicker">Token detail · ${snapshotMeta ? 'CoinGecko snapshot' : 'mock'}</p>
    <h3 id="detail-title">${escapeHtml(token.name)}</h3>
    <p class="detail-meta">${escapeHtml(token.symbol)} · ${escapeHtml(token.layer)} · ${escapeHtml(token.signal)}</p>
    <dl class="detail-metrics">
      <div><dt>Fragility</dt><dd>${fixed(token.fragility, 0)}/100</dd></div>
      <div><dt>Momentum</dt><dd>${fixed(token.momentum, 0)}/100</dd></div>
      <div><dt>Exit capacity</dt><dd>${money(token.exitCapacity)}</dd></div>
      <div><dt>Pool reserve</dt><dd>${money(token.reserve)}</dd></div>
      <div><dt>Venue HHI</dt><dd>${fixed(token.hhi, 2)}</dd></div>
      <div><dt>Median spread</dt><dd>${fixed(token.spread, 2, '%')}</dd></div>
      <div><dt>Top-10 holders</dt><dd>${fixed(token.holderTop10, 1, '%')}</dd></div>
      <div><dt>Data coverage</dt><dd>${fixed(token.coverage, 0, '%')}</dd></div>
    </dl>
    <p><strong>Interpretation:</strong> ${interpretation(token)}</p>
    <div class="breakdown" aria-label="Score breakdown">
      ${breakdown(token).map(([label, value]) => `
        <div class="breakdown-row">
          <span>${label}</span><strong>${Math.round(value)}</strong>
          <span class="meter" aria-hidden="true"><span style="width:${Math.round(value)}%"></span></span>
        </div>`).join('')}
    </div>
    <p class="microcopy">${snapshotMeta ? `Snapshot ${escapeHtml(snapshotMeta.generatedAt)} · ${escapeHtml(snapshotMeta.methodologyVersion)} · Data provided by CoinGecko.` : 'Final version will link this panel to CoinGecko coin/pool identifiers, timestamp, source fields and methodology version.'}</p>`;
}

function interpretation(token) {
  if (token.signal === 'Fragile momentum') return 'Momentum is strong, but the observed exit is narrow and venue concentration is high. This is the “exciting but hard to leave” quadrant.';
  if (token.signal === 'Liquidity illusion') return 'Turnover looks lively while depth and reserve remain thin. Activity may be churn rather than durable liquidity.';
  if (token.signal === 'Quiet resilience') return 'Momentum is moderate, but depth, spread and concentration look healthier in this sample.';
  return 'Mixed evidence. The final product should show what changed since the previous snapshot before drawing a stronger conclusion.';
}

function render() {
  const list = filteredTokens();
  if (!list.some(token => token.id === state.selectedId)) state.selectedId = list[0]?.id || null;
  countEl.textContent = `${list.length} token${list.length === 1 ? '' : 's'} shown · ${snapshotMeta ? `CoinGecko snapshot ${snapshotMeta.generatedAt}` : 'mock data'}`;
  renderQuadrant(list);
  renderRows(list);
  renderDetail(tokens.find(token => token.id === state.selectedId));
}

function selectToken(id, scroll) {
  state.selectedId = id;
  render();
  if (scroll) detailEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  window.setTimeout(() => { toastEl.hidden = true; }, 3200);
}

document.querySelector('#controls').addEventListener('input', render);
document.querySelector('#controls').addEventListener('submit', event => event.preventDefault());
document.querySelector('#reset').addEventListener('click', () => {
  document.querySelector('#search').value = '';
  document.querySelector('#layer').value = 'all';
  document.querySelector('#signal').value = 'all';
  document.querySelector('#sort').value = 'fragility';
  state.selectedId = tokens[0]?.id || null;
  render();
  showToast('Filters reset.');
});

document.querySelector('#copy-headline').addEventListener('click', async () => {
  const text = document.querySelector('#share-finding').textContent;
  try {
    await navigator.clipboard.writeText(text);
    showToast('Share headline copied.');
  } catch {
    showToast(text);
  }
});

const statePanel = document.querySelector('#state-panel');
const stateContent = {
  ready: '',
  loading: '<div class="skeleton" aria-label="Loading snapshot"><span></span><span></span><span></span></div><p>Loading universe, ticker depth and Solana pools…</p>',
  error: '<strong>CoinGecko API temporarily unavailable.</strong><p>The final product will keep the last verified snapshot visible, label it stale, distinguish rate-limit/plan errors and offer retry — never replace missing live data with mock numbers.</p>',
  empty: '<strong>No eligible tokens in this slice.</strong><p>The final product will show the exclusion funnel and a one-click filter reset instead of an unexplained blank table.</p>'
};
document.querySelectorAll('[data-state]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-state]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    const value = button.dataset.state;
    statePanel.hidden = value === 'ready';
    statePanel.innerHTML = stateContent[value];
  });
});


function median(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function applySnapshot(snapshot) {
  if (!snapshot || !Array.isArray(snapshot.tokens) || !snapshot.generatedAt) return false;
  snapshotMeta = snapshot;
  tokens = snapshot.tokens.map(token => ({
    id: token.id,
    name: token.name,
    symbol: token.symbol,
    layer: token.layer,
    signal: token.score?.signal || 'Insufficient data',
    fragility: token.score?.fragility ?? null,
    momentum: token.score?.momentum ?? null,
    exitCapacity: token.liquidity?.exitCapacityUsd ?? null,
    hhi: token.liquidity?.hhi ?? null,
    coverage: token.score?.coverage ?? null,
    spread: token.liquidity?.medianSpreadPct ?? null,
    reserve: token.solana?.totalReserveUsd ?? null,
    holderTop10: token.score?.holderTop10Pct ?? null,
    turnover: token.score?.turnover ?? null,
    components: token.score?.components ?? null
  }));
  state.selectedId = tokens[0]?.id || null;

  const funnel = snapshot.universe?.funnel || {};
  const coverage = snapshot.coverageSummary || {};
  const headline = snapshot.headline;
  const shareText = headline?.volumeToExitDepthOver10Tokens === undefined
    ? 'No volume-to-exit-depth headline could be calculated in this snapshot.'
    : `${headline.volumeToExitDepthOver10Tokens} of ${headline.scoredTokens} heavily traded Solana-ecosystem tokens moved more than 10× their visible 2% exit depth in 24 hours.`;
  const scored = tokens.filter(token => token.coverage >= 60);
  const medianExit = median(scored.map(token => token.exitCapacity).filter(value => value !== null));

  document.querySelector('#data-banner-title').textContent = 'COINGECKO SNAPSHOT';
  document.querySelector('#data-banner-text').textContent = `Verified snapshot generated ${snapshot.generatedAt}. Observed depth is not guaranteed executable liquidity.`;
  document.querySelector('#data-pill').innerHTML = '<span class="dot" aria-hidden="true"></span> CoinGecko snapshot';
  document.querySelector('#headline-kicker').textContent = `Headline finding · ${snapshot.generatedAt}`;
  document.querySelector('#headline-title').textContent = shareText;
  document.querySelector('#headline-note').textContent = headline?.note || 'Share is calculated only across the enriched, sufficiently covered shortlist.';
  document.querySelector('#stat-universe-label').textContent = 'Enriched shortlist';
  document.querySelector('#stat-universe').textContent = `${tokens.length} tokens`;
  document.querySelector('#stat-median-exit').textContent = money(medianExit);
  document.querySelector('#stat-coverage').textContent = `${coverage.scoredTokens ?? scored.length}/${coverage.enrichedTokens ?? tokens.length} scored`;
  document.querySelector('#attribution').textContent = `Data provided by CoinGecko · ${snapshot.methodologyVersion}`;
  document.querySelector('#evidence-copy').textContent = 'Each point is a token from the verified snapshot. Right means stronger momentum; up means greater fragility. The dangerous corner is top-right: exciting, crowded and hard to leave.';
  document.querySelector('#chart-note').textContent = `Snapshot ${snapshot.generatedAt} · select a point or row for detail`;
  document.querySelector('#funnel-kicker').textContent = 'Universe funnel · CoinGecko';
  document.querySelector('#funnel-list').innerHTML = [
    ['Category rows', funnel.categoryRows],
    ['Rank ≤ 100 removed', funnel.excludedRank],
    ['Outside market-cap band', funnel.excludedMarketCap],
    ['Below volume threshold', funnel.excludedVolume],
    ['Stale rows removed', funnel.excludedStale],
    ['Eligible before shortlist', funnel.eligibleBeforeShortlist],
    ['Excluded after detail', funnel.excludedAfterDetail],
    ['Scored / insufficient', `${funnel.scored ?? '—'} / ${funnel.insufficientData ?? '—'}`]
  ].map(([label, value]) => `<li><span>${escapeHtml(label)}</span><strong>${escapeHtml(value ?? '—')}</strong></li>`).join('')
    + `<li class="total"><span>Enriched tokens shown</span><strong>${tokens.length}</strong></li>`;
  document.querySelector('#funnel-note').textContent = `${snapshot.universe?.definition || ''} Depth ${coverage.depthTokens ?? '—'}/${tokens.length}, HHI ${coverage.hhiTokens ?? '—'}/${tokens.length}, Solana mint ${coverage.solanaMintTokens ?? '—'}/${tokens.length}, holders ${coverage.holderTokens ?? '—'}/${tokens.length}, reserve ${coverage.reserveTokens ?? '—'}/${tokens.length}; partial errors ${coverage.partialErrors ?? funnel.partialErrors ?? '—'}.`;
  document.querySelector('#table-caption').textContent = 'CoinGecko snapshot ranking. Select a token to inspect its score breakdown.';
  document.querySelector('#table-note').textContent = '*Observed weaker-side 2% cost-to-move depth across clean tickers. Not guaranteed executable liquidity or investment advice.';
  document.querySelector('#share-kicker').textContent = `EXIT DOOR · ${snapshot.generatedAt}`;
  document.querySelector('#share-finding').textContent = `High volume does not mean you can leave. ${shareText}`;
  document.querySelector('#share-attribution').textContent = `Data provided by CoinGecko · ${snapshot.methodologyVersion}`;
  document.querySelector('#footer-status').innerHTML = `<strong>Exit Door.</strong> CoinGecko snapshot ${escapeHtml(snapshot.generatedAt)}; not investment advice.`;
  document.querySelector('#footer-limitations').textContent = (snapshot.limitations || []).join(' ');
  return true;
}

async function loadSnapshot() {
  for (const path of ['../data/snapshot.json', 'data/snapshot.json']) {
    try {
      const response = await fetch(path, { cache: 'no-store' });
      if (!response.ok) continue;
      if (applySnapshot(await response.json())) break;
    } catch {
      // Keep the clearly labelled mock fallback when no verified snapshot exists.
    }
  }
  render();
}

loadSnapshot();
