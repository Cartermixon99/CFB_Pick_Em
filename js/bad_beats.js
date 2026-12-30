// ==========================================
// BAD BEAT & SPREAD COVER PROBABILITY VISUALIZER
// ==========================================

let badBeatsDataset = null;
let badBeatsLiveTop = null;
let badBeatsListenerAttached = false;
let activeBadBeatIdx = 0;
let badBeatChartMode = 'cover'; // 'cover' | 'win'
let badBeatSpotFilter = 'overall'; // 'overall' | 'home_dog' | 'road_fav' | 'after_bye' | 'non_conf'
let badBeatSearchQuery = '';
let badBeatChartInstance = null;

async function ensureBadBeatsLoaded() {
    if (!badBeatsListenerAttached && typeof db !== 'undefined') {
        badBeatsListenerAttached = true;
        try {
            db.ref('live_feeds/bad_beats').on('value', (snap) => {
                const val = snap.val();
                if (val && Array.isArray(val.top_beats)) {
                    badBeatsLiveTop = val.top_beats;
                    const el = document.getElementById('chaos-badbeats-view');
                    if (el && !el.classList.contains('hidden')) renderBadBeatsView();
                }
            }, () => {});
        } catch (e) {}
    }
    if (badBeatsDataset) return badBeatsDataset;
    const res = await fetch('data/bad_beats.json');
    if (!res.ok) throw new Error(`Failed to load bad_beats.json (${res.status})`);
    badBeatsDataset = await res.json();
    return badBeatsDataset;
}

function estimateClientCoverProbability(spreadMargin, secondsRemaining, down = 1, distance = 10, yardLine = 75, homeHasBall = true) {
    const sec = Math.max(15, Math.min(3600, Number(secondsRemaining) || 1800));
    const sigma = 13.5 * Math.sqrt(sec / 3600) + 0.45;
    const yte = Math.max(1, Math.min(99, Number(yardLine) || 75));
    let epPoss = 0;
    if (sec > 20) {
        const baseEp = Math.max(0.2, 4.2 * (1 - yte / 100));
        const downPen = Math.max(0.25, 1 - 0.16 * Math.max(0, down - 1) - 0.02 * Math.max(0, distance - 10));
        epPoss = baseEp * downPen * (homeHasBall ? 1 : -1);
    }
    const z = (Number(spreadMargin) + 0.55 * epPoss) / sigma;
    // Abramowitz & Stegun erf approximation
    const sign = z < 0 ? -1 : 1;
    const x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    const prob = 0.5 * (1 + sign * y);
    return Math.max(0.005, Math.min(0.995, prob));
}

function selectBadBeatIndex(idx) {
    activeBadBeatIdx = idx;
    renderBadBeatsView();
}

function setBadBeatChartMode(mode) {
    badBeatChartMode = mode;
    renderBadBeatsView();
}

function setBadBeatSpotFilter(spot) {
    badBeatSpotFilter = spot;
    renderBadBeatsSpotTabs();
    renderBadBeatsAtsTable();
}

function renderBadBeatsSpotTabs() {
    const el = document.getElementById('badbeats-spot-tabs');
    if (!el) return;
    const spots = [
        ['overall', 'Overall ATS'],
        ['home_dog', 'Home Underdog'],
        ['road_fav', 'Road Favorite'],
        ['after_bye', 'After Bye Week'],
        ['non_conf', 'Non-Conference'],
    ];
    el.innerHTML = spots.map(([id, label]) => `<button type="button" onclick="setBadBeatSpotFilter('${id}')" class="min-h-[44px] px-3.5 py-2 rounded-lg font-bold text-xs whitespace-nowrap cursor-pointer transition-all duration-150 active:scale-[0.98] ${badBeatSpotFilter === id ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">${label}</button>`).join('');
}

function renderCoverProbabilityChart(canvasId, points, homeTeam, mode = 'cover', existingChart = null) {
    if (existingChart && typeof existingChart.destroy === 'function') existingChart.destroy();
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined' || !Array.isArray(points) || !points.length) return null;

    const values = points.map(pt => mode === 'cover' ? pt.cp : pt.wp);
    const thresholdLine = points.map(() => 50);

    return new Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
            labels: points.map((_, i) => `P${i + 1}`),
            datasets: [
                {
                    label: mode === 'cover' ? `${homeTeam} Spread Cover %` : `${homeTeam} Straight-Up Win %`,
                    data: values,
                    borderColor: '#0F172A',
                    borderWidth: 2.5,
                    tension: 0.22,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    fill: {
                        target: { value: 50 },
                        above: 'rgba(16, 185, 129, 0.22)',
                        below: 'rgba(239, 68, 68, 0.22)',
                    },
                },
                {
                    label: '50% Threshold',
                    data: thresholdLine,
                    borderColor: 'rgba(100, 116, 139, 0.55)',
                    borderDash: [5, 5],
                    borderWidth: 1.5,
                    pointRadius: 0,
                    fill: false,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        afterLabel: (ctx) => {
                            if (ctx.datasetIndex !== 0) return [];
                            const pt = points[ctx.dataIndex];
                            return pt ? [`Score: ${pt.sc || ''}`, String(pt.txt || '').slice(0, 80)] : [];
                        }
                    }
                }
            },
            scales: {
                y: { min: 0, max: 100, ticks: { callback: v => `${v}%` } },
                x: { display: false }
            }
        }
    });
}

function renderBadBeatsAtsTable() {
    const tbody = document.getElementById('badbeats-ats-tbody');
    if (!tbody || !badBeatsDataset) return;

    const q = badBeatSearchQuery.trim().toLowerCase();
    const rows = (badBeatsDataset.ats_trends || []).filter(r => {
        if (q && !r.team.toLowerCase().includes(q)) return false;
        const tup = r[badBeatSpotFilter] || [0, 0, 0];
        return (tup[0] + tup[1] + tup[2]) > 0;
    }).map(r => {
        const [w, l, p] = r[badBeatSpotFilter] || [0, 0, 0];
        const pct = (w + l) > 0 ? ((w / (w + l)) * 100) : 0;
        return { team: r.team, w, l, p, pct, overall: r.overall };
    }).sort((a, b) => b.pct - a.pct || b.w - a.w || a.team.localeCompare(b.team));

    tbody.innerHTML = rows.slice(0, 60).map((r, i) => `
        <tr class="hover:bg-slate-50">
            <td class="p-2.5 font-mono font-bold text-slate-400">${i + 1}</td>
            <td class="p-2.5 font-black text-slate-900">
                <div class="flex items-center gap-2">
                    ${renderTeamLogo(r.team, 'w-6 h-6')}
                    <span class="truncate">${highlightEscape(r.team)}</span>
                </div>
            </td>
            <td class="p-2.5 text-right font-mono font-bold text-slate-700">${r.w}-${r.l}${r.p ? `-${r.p}` : ''}</td>
            <td class="p-2.5 text-right font-mono font-black ${r.pct >= 55 ? 'text-emerald-600' : (r.pct <= 40 ? 'text-rose-600' : 'text-slate-700')}">${r.pct.toFixed(1)}%</td>
            <td class="p-2.5 text-right font-mono text-xs text-slate-500">${r.overall[0]}-${r.overall[1]}${r.overall[2] ? `-${r.overall[2]}` : ''}</td>
        </tr>
    `).join('');
}

async function renderBadBeatsView() {
    const container = document.getElementById('chaos-badbeats-view');
    if (!container) return;

    if (!badBeatsDataset) {
        container.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-500">Scanning closing spreads &amp; play-by-play collapses...</div>`;
        try {
            await ensureBadBeatsLoaded();
        } catch (err) {
            container.innerHTML = renderEmptyState('Bad Beats Data Unavailable', 'Run scripts/build_bad_beats.py to generate data/bad_beats.json.', 'trending-down');
            renderIcons();
            return;
        }
    }

    const beats = (badBeatsLiveTop && badBeatsLiveTop.length) ? badBeatsLiveTop : (badBeatsDataset.bad_beats || []);
    if (activeBadBeatIdx >= beats.length) activeBadBeatIdx = 0;
    const activeBeat = beats[activeBadBeatIdx];

    const hallCards = beats.slice(0, 8).map((b, i) => {
        const isSel = i === activeBadBeatIdx;
        const lineStr = b.victim_line > 0 ? `+${b.victim_line}` : String(b.victim_line);
        return `<button type="button" onclick="selectBadBeatIndex(${i})" class="text-left p-3.5 rounded-xl border transition-all cursor-pointer ${isSel ? 'bg-slate-900 text-white border-purple-500 ring-2 ring-purple-500/40' : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'}">
            <div class="flex items-center justify-between gap-2 mb-1.5">
                <span class="text-[10px] font-black uppercase tracking-wider ${isSel ? 'text-rose-400' : 'text-rose-600'}">#${i + 1} Bad Beat • Wk ${b.week}</span>
                <span class="px-2 py-0.5 rounded font-mono text-[10px] font-black ${isSel ? 'bg-rose-500/20 text-rose-300' : 'bg-rose-50 text-rose-700'}">Peak ${b.max_victim_cover_prob}%</span>
            </div>
            <div class="font-black text-xs sm:text-sm truncate">${highlightEscape(b.victim_team)} (${highlightEscape(lineStr)})</div>
            <div class="text-[11px] font-semibold ${isSel ? 'text-slate-300' : 'text-slate-500'} truncate mt-0.5">${highlightEscape(b.away)} ${b.away_points} @ ${highlightEscape(b.home)} ${b.home_points}</div>
        </button>`;
    }).join('');

    const spotTabs = [
        ['overall', 'Overall ATS'],
        ['home_dog', 'Home Underdog'],
        ['road_fav', 'Road Favorite'],
        ['after_bye', 'After Bye Week'],
        ['non_conf', 'Non-Conference'],
    ].map(([id, label]) => `<button type="button" onclick="setBadBeatSpotFilter('${id}')" class="min-h-[44px] px-3.5 py-2 rounded-lg font-bold text-xs whitespace-nowrap cursor-pointer transition-all duration-150 active:scale-[0.98] ${badBeatSpotFilter === id ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">${label}</button>`).join('');

    container.innerHTML = `
        <div class="space-y-4">
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white shadow-sm">
                <h3 class="text-base sm:text-lg font-black">Weekly Bad Beat Hall of Shame</h3>
                <p class="text-xs text-slate-400 mt-0.5">Games where the losing spread side held &ge;92% cover probability in the final minutes before a devastating flip.</p>
                ${beats.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-4">${hallCards}</div>` : '<p class="text-xs text-slate-400 mt-3">No &ge;92% late cover collapses detected in the current batch.</p>'}
            </div>

            ${activeBeat ? `
                <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">${highlightEscape(activeBeat.date)} • Closing Home Spread: ${activeBeat.closing_home_spread > 0 ? `+${activeBeat.closing_home_spread}` : activeBeat.closing_home_spread}</div>
                            <h4 class="text-base sm:text-lg font-black text-slate-900">${highlightEscape(activeBeat.away)} ${activeBeat.away_points} @ ${highlightEscape(activeBeat.home)} ${activeBeat.home_points}</h4>
                        </div>
                        <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                            <button type="button" onclick="setBadBeatChartMode('cover')" class="min-h-[44px] px-3.5 py-2 rounded-md font-bold text-xs cursor-pointer transition-all active:scale-[0.98] ${badBeatChartMode === 'cover' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">Spread Cover %</button>
                            <button type="button" onclick="setBadBeatChartMode('win')" class="min-h-[44px] px-3.5 py-2 rounded-md font-bold text-xs cursor-pointer transition-all active:scale-[0.98] ${badBeatChartMode === 'win' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">Straight-Up Win %</button>
                        </div>
                    </div>
                    ${activeBeat.flip_play ? `
                        <div class="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-950">
                            <span class="font-black uppercase text-[10px] tracking-wider text-rose-700 block mb-0.5">Backdoor / Late Flip Play (${activeBeat.flip_play.swing_pct}% Cover Swing • Score ${highlightEscape(activeBeat.flip_play.score)})</span>
                            <span class="font-semibold">${highlightEscape(activeBeat.flip_play.text)}</span>
                        </div>
                    ` : ''}
                    <div class="h-64 relative"><canvas id="badbeat-cover-chart"></canvas></div>
                </div>
            ` : ''}

            <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h4 class="font-black text-base text-slate-900">Situational ATS Trend Explorer</h4>
                        <p class="text-xs text-slate-500">Filter FBS programs by Against-The-Spread performance in specific betting spots.</p>
                    </div>
                    <input type="search" value="${highlightEscape(badBeatSearchQuery)}" oninput="badBeatSearchQuery=this.value; renderBadBeatsAtsTable();" placeholder="Search team..." class="w-full sm:w-44 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-semibold">
                </div>
                <div id="badbeats-spot-tabs" class="flex flex-wrap gap-1.5">${spotTabs}</div>
                <div class="overflow-x-auto max-h-96 overflow-y-auto border border-slate-100 rounded-xl">
                    <table class="w-full text-left text-xs sm:text-sm">
                        <thead class="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500 sticky top-0">
                            <tr>
                                <th class="p-2.5">#</th>
                                <th class="p-2.5">Program</th>
                                <th class="p-2.5 text-right">Spot ATS</th>
                                <th class="p-2.5 text-right">Cover %</th>
                                <th class="p-2.5 text-right">Overall ATS</th>
                            </tr>
                        </thead>
                        <tbody id="badbeats-ats-tbody" class="divide-y divide-slate-100"></tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    if (activeBeat && activeBeat.curve) {
        badBeatChartInstance = renderCoverProbabilityChart('badbeat-cover-chart', activeBeat.curve, activeBeat.home, badBeatChartMode, badBeatChartInstance);
    }
    renderBadBeatsAtsTable();
    renderIcons();
}

let modalSummaryProbState = null;
let modalSummaryProbChart = null;

function initModalSummaryProbChart(summaryData, game, homeTeam) {
    const section = document.getElementById('summary-prob-section');
    if (!section) return;
    const wpArr = Array.isArray(summaryData?.winprobability) ? summaryData.winprobability : [];
    if (!wpArr.length) {
        section.classList.add('hidden');
        return;
    }

    // Build playId -> score/down/yardline map from drives if available
    const playMeta = new Map();
    const allDrives = [
        ...(summaryData?.drives?.previous || []),
        ...(summaryData?.drives?.current ? [summaryData.drives.current] : []),
    ];
    allDrives.forEach(drv => {
        (drv.plays || []).forEach(p => {
            if (p.id) {
                playMeta.set(String(p.id), {
                    hScore: Number(p.homeScore ?? 0),
                    aScore: Number(p.awayScore ?? 0),
                    text: p.text || '',
                    down: Number(p.start?.down || 1),
                    distance: Number(p.start?.distance || 10),
                    yardLine: Number(p.start?.yardsToEndzone || 75),
                });
            }
        });
    });

    const spread = Number.isFinite(game?.spread) ? Number(game.spread) : 0;
    const n = wpArr.length;
    const points = [];
    const step = Math.max(1, Math.floor(n / 45));
    let lastH = 0;
    let lastA = 0;
    for (let i = 0; i < n; i += step) {
        const w = wpArr[i];
        const meta = playMeta.get(String(w.playId));
        if (meta) {
            lastH = meta.hScore;
            lastA = meta.aScore;
        }
        const hSc = lastH;
        const aSc = lastA;
        const secRem = w.secondsLeft !== undefined ? Number(w.secondsLeft) : Math.max(10, 3600 * (1 - i / Math.max(1, n - 1)));
        const coverProb = estimateClientCoverProbability((hSc - aSc) + spread, secRem, meta?.down || 1, meta?.distance || 10, meta?.yardLine || 75, true);
        points.push({
            p: i,
            wp: Number((Number(w.homeWinPercentage ?? 0.5) * 100).toFixed(1)),
            cp: Number((coverProb * 100).toFixed(1)),
            sc: `${aSc}-${hSc}`,
            txt: meta?.text || '',
        });
    }

    modalSummaryProbState = { points, homeTeam, mode: Number.isFinite(game?.spread) ? 'cover' : 'win' };
    section.classList.remove('hidden');
    toggleModalSummaryProb(modalSummaryProbState.mode);
}

function toggleModalSummaryProb(mode) {
    if (!modalSummaryProbState) return;
    modalSummaryProbState.mode = mode;
    const btnWin = document.getElementById('modal-prob-btn-win');
    const btnCov = document.getElementById('modal-prob-btn-cover');
    if (btnWin) btnWin.className = mode === 'win' ? 'px-2.5 py-1 rounded text-[10px] font-bold bg-purple-600 text-white cursor-pointer' : 'px-2.5 py-1 rounded text-[10px] font-bold text-slate-400 hover:text-white cursor-pointer';
    if (btnCov) btnCov.className = mode === 'cover' ? 'px-2.5 py-1 rounded text-[10px] font-bold bg-purple-600 text-white cursor-pointer' : 'px-2.5 py-1 rounded text-[10px] font-bold text-slate-400 hover:text-white cursor-pointer';
    modalSummaryProbChart = renderCoverProbabilityChart('summary-prob-chart', modalSummaryProbState.points, modalSummaryProbState.homeTeam, mode, modalSummaryProbChart);
}
