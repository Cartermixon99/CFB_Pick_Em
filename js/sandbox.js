// ==========================================
// CUSTOM ADVANCED METRIC SANDBOX (BUILD-YOUR-OWN POWER RATING)
// ==========================================

let sandboxMatrixData = null;
let sandboxWeights = [70, 70, 50, 40, 30, 40, 20]; // off_epa, def_epa, success_rate, explosive, havoc, talent, hist_decay
let sandboxConfFilter = 'ALL';
let sandboxSearchQuery = '';
let sandboxEdgeThreshold = 4.0;
let sandboxPrevRankMap = new Map();

const SANDBOX_SLIDER_DEFS = [
    { idx: 0, label: 'Offensive EPA / Play', desc: 'Passing & rushing efficiency per snap' },
    { idx: 1, label: 'Defensive EPA / Play', desc: 'Points prevented per defensive snap' },
    { idx: 2, label: 'Net Success Rate', desc: 'Down-to-down consistency margin' },
    { idx: 3, label: 'Explosive Play Margin', desc: 'Big-play PPA differential' },
    { idx: 4, label: 'Havoc Rate Diff', desc: 'TFLs, sacks, forced fumbles, PBUs' },
    { idx: 5, label: 'Talent Composite', desc: '247Sports roster recruiting composite' },
    { idx: 6, label: 'Historical Decay Factor', desc: 'Time-decayed multi-decade win %' },
];

const SANDBOX_PRESETS = {
    balanced: [70, 70, 50, 40, 30, 40, 20],
    analytics: [85, 85, 75, 55, 35, 0, 0],
    recruiting: [35, 35, 25, 20, 15, 95, 75],
    chaos: [40, 50, 20, 90, 95, 10, 0],
};

async function ensureSandboxLoaded() {
    if (sandboxMatrixData) return sandboxMatrixData;
    const res = await fetch('data/sandbox_matrix.json');
    if (!res.ok) throw new Error(`Failed to load sandbox_matrix.json (${res.status})`);
    sandboxMatrixData = await res.json();
    return sandboxMatrixData;
}

function parseSandboxWeightsFromUrl() {
    try {
        const params = new URLSearchParams(window.location.search);
        const w = params.get('w');
        if (!w) return;
        const parsed = w.split(',').map(x => Math.max(0, Math.min(100, Number(x))));
        if (parsed.length === 7 && parsed.every(n => Number.isFinite(n))) {
            sandboxWeights = parsed;
        }
    } catch (e) {}
}

function syncSandboxWeightsToUrl() {
    try {
        const url = new URL(window.location.href);
        url.searchParams.set('tab', 'lab');
        url.searchParams.set('sub', 'sandbox');
        url.searchParams.set('w', sandboxWeights.join(','));
        window.history.replaceState({}, '', url.toString());
    } catch (e) {}
}

function applySandboxPreset(key) {
    if (!SANDBOX_PRESETS[key]) return;
    sandboxWeights = SANDBOX_PRESETS[key].slice();
    SANDBOX_SLIDER_DEFS.forEach(d => {
        const inp = document.getElementById(`sandbox-slider-${d.idx}`);
        const val = document.getElementById(`sandbox-val-${d.idx}`);
        if (inp) inp.value = sandboxWeights[d.idx];
        if (val) val.innerText = `${sandboxWeights[d.idx]}%`;
    });
    syncSandboxWeightsToUrl();
    recomputeSandboxInstant();
}

let _sandboxRafId = null;
function scheduleSandboxRecompute() {
    if (_sandboxRafId !== null) return;
    if (typeof requestAnimationFrame === 'function') {
        _sandboxRafId = requestAnimationFrame(() => {
            _sandboxRafId = null;
            recomputeSandboxInstant();
        });
    } else {
        recomputeSandboxInstant();
    }
}

function onSandboxSliderInput(idx, rawVal) {
    sandboxWeights[idx] = Math.max(0, Math.min(100, Number(rawVal) || 0));
    const valEl = document.getElementById(`sandbox-val-${idx}`);
    if (valEl) valEl.innerText = `${sandboxWeights[idx]}%`;
    syncSandboxWeightsToUrl();
    scheduleSandboxRecompute();
}

function setSandboxConfFilter(conf) {
    sandboxConfFilter = conf;
    recomputeSandboxInstant();
}

function setSandboxEdgeThreshold(val) {
    sandboxEdgeThreshold = Number(val) || 4.0;
    recomputeSandboxInstant();
}

function shareSandboxFormula() {
    syncSandboxWeightsToUrl();
    const url = window.location.href;
    if (typeof copyOrShareText === 'function') {
        copyOrShareText('Custom CFB Power Rating Formula', `Check out my custom CFB Power Rating model & 10-Year ATS backtest:\n${url}`);
    } else if (typeof openShareModal === 'function') {
        openShareModal('Share Custom Formula', url);
    }
}

function runSandboxMath(weights) {
    if (!sandboxMatrixData) return null;
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    const normW = weights.map(w => w / totalW);
    const endYearStr = String(sandboxMatrixData.end_year);
    const currentVectors = sandboxMatrixData.season_zscores[endYearStr] || [];
    const teams = sandboxMatrixData.teams || [];

    // 1. Score & rank all 134+ FBS teams
    const ranked = teams.map((t, i) => {
        const vec = currentVectors[i] || [0, 0, 0, 0, 0, 0, 0];
        let rating = 0;
        for (let k = 0; k < 7; k++) rating += normW[k] * (vec[k] || 0);
        return { idx: i, name: t.name, conf: t.conf, record: t.record, rating };
    }).sort((a, b) => b.rating - a.rating);

    ranked.forEach((r, pos) => {
        const rank = pos + 1;
        const prev = sandboxPrevRankMap.get(r.name);
        r.rank = rank;
        r.delta = prev !== undefined ? (prev - rank) : 0;
    });

    // Update prev rank map for next slider tick
    const nextPrev = new Map();
    ranked.forEach(r => nextPrev.set(r.name, r.rank));
    sandboxPrevRankMap = nextPrev;

    // 2. 10-year ATS Backtest across all cached historical games (<5ms)
    const seasonRatings = {};
    for (const [yr, mat] of Object.entries(sandboxMatrixData.season_zscores)) {
        const arr = new Float64Array(mat.length);
        for (let i = 0; i < mat.length; i++) {
            const vec = mat[i];
            let s = 0;
            for (let k = 0; k < 7; k++) s += normW[k] * vec[k];
            arr[i] = s;
        }
        seasonRatings[Number(yr)] = arr;
    }

    const SCALE_PTS = 11.5;
    const HFA = 2.4;
    let allW = 0, allL = 0, allP = 0;
    let edgeW = 0, edgeL = 0, edgeP = 0;
    const bySeason = {};

    const games = sandboxMatrixData.historical_games || [];
    for (let i = 0; i < games.length; i++) {
        const [yr, hIdx, aIdx, actualHomeMargin, closingHomeSpread, isNeutral] = games[i];
        const ratings = seasonRatings[yr];
        if (!ratings) continue;

        const projHomeMargin = (ratings[hIdx] - ratings[aIdx]) * SCALE_PTS + (isNeutral ? 0 : HFA);
        // Vegas implies home margin = -closingHomeSpread
        const vegasHomeMargin = -closingHomeSpread;
        const modelEdge = projHomeMargin - vegasHomeMargin; // > 0 means bet Home ATS
        if (Math.abs(modelEdge) < 0.25) continue;

        const actualCoverMargin = actualHomeMargin + closingHomeSpread;
        if (actualCoverMargin === 0) {
            allP++;
            if (Math.abs(modelEdge) >= sandboxEdgeThreshold) edgeP++;
            continue;
        }

        const pickedHome = modelEdge > 0;
        const won = pickedHome ? (actualCoverMargin > 0) : (actualCoverMargin < 0);
        if (won) allW++; else allL++;

        const sRec = bySeason[yr] || (bySeason[yr] = { w: 0, l: 0 });
        if (Math.abs(modelEdge) >= sandboxEdgeThreshold) {
            if (won) { edgeW++; sRec.w++; } else { edgeL++; sRec.l++; }
        }
    }

    const allDecided = Math.max(1, allW + allL);
    const edgeDecided = Math.max(1, edgeW + edgeL);
    const roiPct = ((edgeW * (100 / 110) - edgeL) / edgeDecided) * 100;

    return {
        ranked,
        backtest: {
            allW, allL, allP,
            allPct: ((allW / allDecided) * 100).toFixed(1),
            edgeW, edgeL, edgeP,
            edgePct: ((edgeW / edgeDecided) * 100).toFixed(1),
            roiPct: roiPct.toFixed(1),
            bySeason,
        }
    };
}

function recomputeSandboxInstant() {
    const t0 = performance.now();
    const res = runSandboxMath(sandboxWeights);
    const elapsedMs = (performance.now() - t0).toFixed(2);
    if (!res) return;

    const bt = res.backtest;
    const btEl = document.getElementById('sandbox-backtest-cards');
    if (btEl) {
        const edgeGood = Number(bt.edgePct) >= 52.4;
        btEl.innerHTML = `
            <div class="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Overall 10-Yr ATS</div>
                <div class="text-2xl font-black font-mono text-white mt-0.5">${bt.allPct}%</div>
                <div class="text-xs font-bold text-slate-400">${bt.allW}-${bt.allL}-${bt.allP}</div>
            </div>
            <div class="bg-slate-950 border ${edgeGood ? 'border-emerald-500/50' : 'border-slate-800'} rounded-xl p-3.5">
                <div class="text-[10px] font-black uppercase tracking-wider text-purple-400">Edge &ge; ${sandboxEdgeThreshold.toFixed(1)} Pts ATS</div>
                <div class="text-2xl font-black font-mono ${edgeGood ? 'text-[#4DFFBC]' : 'text-white'} mt-0.5">${bt.edgePct}%</div>
                <div class="text-xs font-bold text-slate-400">${bt.edgeW}-${bt.edgeL}-${bt.edgeP} (ROI ${Number(bt.roiPct) >= 0 ? '+' : ''}${bt.roiPct}%)</div>
            </div>
            <div class="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Engine Speed</div>
                <div class="text-2xl font-black font-mono text-[#4DFFBC] mt-0.5">${elapsedMs}ms</div>
                <div class="text-xs font-bold text-slate-400">${(sandboxMatrixData.historical_games || []).length} historical lines</div>
            </div>
        `;
    }

    const q = sandboxSearchQuery.trim().toLowerCase();
    const p4 = new Set(['SEC', 'Big Ten', 'Big 12', 'ACC']);
    const filtered = res.ranked.filter(r => {
        if (sandboxConfFilter === 'P4' && !p4.has(r.conf)) return false;
        if (sandboxConfFilter !== 'ALL' && sandboxConfFilter !== 'P4' && r.conf !== sandboxConfFilter) return false;
        if (q && !r.name.toLowerCase().includes(q) && !r.conf.toLowerCase().includes(q)) return false;
        return true;
    }).slice(0, 40);

    const tableBody = document.getElementById('sandbox-rankings-body');
    if (tableBody) {
        tableBody.innerHTML = filtered.map(r => {
            const deltaHtml = r.delta > 0
                ? `<span class="text-emerald-600 font-black text-[11px]">&#9650; ${r.delta}</span>`
                : (r.delta < 0 ? `<span class="text-rose-600 font-black text-[11px]">&#9660; ${Math.abs(r.delta)}</span>` : `<span class="text-slate-300 font-bold text-[11px]">—</span>`);
            return `<tr class="hover:bg-slate-50">
                <td class="p-2.5 font-mono font-black text-slate-700">${r.rank}</td>
                <td class="p-2.5 text-center">${deltaHtml}</td>
                <td class="p-2.5 font-black text-slate-900">
                    <div class="flex items-center gap-2">
                        ${renderTeamLogo(r.name, 'w-6 h-6')}
                        <span class="truncate">${highlightEscape(r.name)}</span>
                    </div>
                </td>
                <td class="p-2.5 text-xs font-semibold text-slate-500">${highlightEscape(r.conf)}</td>
                <td class="p-2.5 text-right font-mono text-xs font-bold text-slate-600">${highlightEscape(r.record)}</td>
                <td class="p-2.5 text-right font-mono font-black ${r.rating >= 0 ? 'text-purple-700' : 'text-slate-500'}">${r.rating >= 0 ? '+' : ''}${r.rating.toFixed(2)}</td>
            </tr>`;
        }).join('');
    }
}

async function renderSandboxView() {
    const container = document.getElementById('lab-sandbox-view');
    if (!container) return;

    parseSandboxWeightsFromUrl();

    if (!sandboxMatrixData) {
        container.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-500">Loading 10-year Z-score matrix &amp; historical lines...</div>`;
        try {
            await ensureSandboxLoaded();
        } catch (err) {
            container.innerHTML = renderEmptyState('Sandbox Matrix Unavailable', 'Run scripts/build_metric_sandbox.py to build data/sandbox_matrix.json.', 'sliders');
            renderIcons();
            return;
        }
    }

    const slidersHTML = SANDBOX_SLIDER_DEFS.map(d => `
        <div class="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div class="flex items-center justify-between gap-2 mb-1">
                <span class="font-black text-xs text-slate-800">${highlightEscape(d.label)}</span>
                <span id="sandbox-val-${d.idx}" class="font-mono font-black text-xs text-purple-700">${sandboxWeights[d.idx]}%</span>
            </div>
            <input id="sandbox-slider-${d.idx}" type="range" min="0" max="100" value="${sandboxWeights[d.idx]}" oninput="onSandboxSliderInput(${d.idx}, this.value)" class="w-full accent-purple-600 cursor-pointer h-2">
            <p class="text-[10px] text-slate-500 font-medium mt-1">${highlightEscape(d.desc)}</p>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="space-y-4">
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white shadow-sm space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 class="text-lg sm:text-xl font-black">10-Year ATS Backtester &amp; Power Rating Builder</h3>
                        <p class="text-xs text-slate-400">Move any slider below to re-rank all ${sandboxMatrixData.teams?.length || 134} FBS teams and backtest ${sandboxMatrixData.start_year}–${sandboxMatrixData.end_year} closing spreads in real time.</p>
                    </div>
                    <button type="button" onclick="shareSandboxFormula()" class="min-h-[44px] px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-all duration-150 active:scale-[0.98]">
                        <i data-lucide="share-2" class="w-3.5 h-3.5"></i> Share Formula URL
                    </button>
                </div>
                <div id="sandbox-backtest-cards" class="grid grid-cols-1 sm:grid-cols-3 gap-3"></div>
                <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">Presets:</span>
                        <button type="button" onclick="applySandboxPreset('balanced')" class="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer transition-all active:scale-[0.98]">Balanced</button>
                        <button type="button" onclick="applySandboxPreset('analytics')" class="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer transition-all active:scale-[0.98]">Pure EPA</button>
                        <button type="button" onclick="applySandboxPreset('recruiting')" class="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer transition-all active:scale-[0.98]">Blueblood Talent</button>
                        <button type="button" onclick="applySandboxPreset('chaos')" class="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer transition-all active:scale-[0.98]">Explosive &amp; Havoc</button>
                    </div>
                    <div class="flex items-center gap-1.5 text-xs">
                        <label for="sandbox-edge-select" class="text-slate-400 font-bold">Min Edge:</label>
                        <select id="sandbox-edge-select" onchange="setSandboxEdgeThreshold(this.value)" class="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-2 text-white font-bold text-base sm:text-xs">
                            <option value="2" ${sandboxEdgeThreshold === 2 ? 'selected' : ''}>2+ Pts</option>
                            <option value="4" ${sandboxEdgeThreshold === 4 ? 'selected' : ''}>4+ Pts</option>
                            <option value="6" ${sandboxEdgeThreshold === 6 ? 'selected' : ''}>6+ Pts</option>
                            <option value="8" ${sandboxEdgeThreshold === 8 ? 'selected' : ''}>8+ Pts</option>
                        </select>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div class="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 shadow-xs">
                    <h4 class="font-black text-sm text-slate-900 mb-2">Formula Weights</h4>
                    ${slidersHTML}
                </div>
                <div class="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h4 class="font-black text-sm text-slate-900">Live FBS Power Rankings (${sandboxMatrixData.end_year})</h4>
                        <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                            <select onchange="setSandboxConfFilter(this.value)" aria-label="Conference filter" class="px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-bold text-slate-800">
                                <option value="ALL">All FBS</option>
                                <option value="P4">Power 4</option>
                                <option value="SEC">SEC</option>
                                <option value="Big Ten">Big Ten</option>
                                <option value="Big 12">Big 12</option>
                                <option value="ACC">ACC</option>
                            </select>
                            <input type="search" oninput="sandboxSearchQuery=this.value; recomputeSandboxInstant();" placeholder="Search team..." class="flex-1 sm:w-44 px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-semibold">
                        </div>
                    </div>
                    <div class="overflow-x-auto flex-1 max-h-[520px] overflow-y-auto border border-slate-100 rounded-xl">
                        <table class="w-full text-left text-xs sm:text-sm">
                            <thead class="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500 sticky top-0">
                                <tr>
                                    <th class="p-2.5">Rk</th>
                                    <th class="p-2.5 text-center">&#916;</th>
                                    <th class="p-2.5">Team</th>
                                    <th class="p-2.5">Conf</th>
                                    <th class="p-2.5 text-right">Rec</th>
                                    <th class="p-2.5 text-right">Z-Score</th>
                                </tr>
                            </thead>
                            <tbody id="sandbox-rankings-body" class="divide-y divide-slate-100"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    recomputeSandboxInstant();
    renderIcons();
}
