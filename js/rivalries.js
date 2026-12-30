// ==========================================
// RIVALRY HISTORY & SALT INDEX EXPLORER (WINSIPEDIA 2.0)
// ==========================================

let rivalryIndexData = null;
const rivalryDetailCache = new Map();
let activeRivalrySlug = 'clean-old-fashioned-hate';
let activeVaultGameIdx = 0;
let rivalryRadarChart = null;
let rivalryEraChart = null;
let rivalryWpChart = null;
let customRivalryPair = null;

async function ensureRivalryIndexLoaded() {
    if (rivalryIndexData) return rivalryIndexData;
    const res = await fetch('data/rivalries/index.json');
    if (!res.ok) throw new Error(`Failed to load rivalries index (${res.status})`);
    rivalryIndexData = await res.json();
    return rivalryIndexData;
}

async function fetchRivalryDetail(slug) {
    if (rivalryDetailCache.has(slug)) return rivalryDetailCache.get(slug);
    const res = await fetch(`data/rivalries/${encodeURIComponent(slug)}.json`);
    if (!res.ok) throw new Error(`Failed to load rivalry ${slug}`);
    const data = await res.json();
    rivalryDetailCache.set(slug, data);
    return data;
}

function selectRivalrySlug(slug) {
    customRivalryPair = null;
    activeRivalrySlug = slug;
    activeVaultGameIdx = 0;
    renderRivalriesView();
}

function selectVaultGame(idx) {
    activeVaultGameIdx = idx;
    renderRivalriesView();
}

function applyCustomRivalryMatchup() {
    const selA = document.getElementById('rivalry-pick-a');
    const selB = document.getElementById('rivalry-pick-b');
    if (!selA || !selB) return;
    const teamA = selA.value;
    const teamB = selB.value;
    if (!teamA || !teamB || teamA === teamB) return;

    const list = rivalryIndexData?.rivalries || [];
    const match = list.find(r =>
        (r.team_a === teamA && r.team_b === teamB) ||
        (r.team_a === teamB && r.team_b === teamA)
    );
    if (match) {
        selectRivalrySlug(match.slug);
        return;
    }
    customRivalryPair = { teamA, teamB };
    renderRivalriesView();
}

function updateSeriesDeficitSimulation(trailingTeam, deficit, yearsPerMeeting = 1) {
    const slider = document.getElementById('rivalry-deficit-slider');
    const outEl = document.getElementById('rivalry-deficit-output');
    if (!slider || !outEl) return;
    const streak = Number(slider.value);
    const baseYear = new Date().getFullYear();
    const targetYear = baseYear + streak * yearsPerMeeting;
    const needed = Math.max(0, deficit);
    let msg = '';
    if (needed === 0) {
        msg = `Series is tied! <b>1</b> win puts <b>${highlightEscape(trailingTeam)}</b> ahead in <b>${baseYear + 1}</b>.`;
    } else if (streak < needed) {
        msg = `After <b>${streak}</b> straight win${streak === 1 ? '' : 's'} (by <b>${targetYear}</b>), <b>${highlightEscape(trailingTeam)}</b> still trails by <b>${needed - streak}</b> game${needed - streak === 1 ? '' : 's'}.`;
    } else if (streak === needed) {
        msg = `<b>${streak}</b> consecutive wins ties the all-time series in <b>${targetYear}</b>!`;
    } else {
        msg = `<b>${streak}</b> straight wins flips the series lead (+${streak - needed}) by <b>${targetYear}</b>!`;
    }
    outEl.innerHTML = msg;
}

function buildCustomPairFallbackData(teamA, teamB) {
    const fpiA = (typeof getCfbFPI === 'function') ? getCfbFPI(teamA).toFixed(1) : '0.0';
    const fpiB = (typeof getCfbFPI === 'function') ? getCfbFPI(teamB).toFixed(1) : '0.0';
    const recA = (typeof getTeamCurrentRecord === 'function') ? getTeamCurrentRecord(teamA, 'CFB') : '0-0';
    const recB = (typeof getTeamCurrentRecord === 'function') ? getTeamCurrentRecord(teamB, 'CFB') : '0-0';
    return {
        isCustomFallback: true,
        name: `${teamA} vs. ${teamB}`,
        team_a: teamA,
        team_b: teamB,
        fpiA,
        fpiB,
        recA,
        recB,
    };
}

function destroyRivalryCharts() {
    [rivalryRadarChart, rivalryEraChart, rivalryWpChart].forEach(ch => {
        if (ch && typeof ch.destroy === 'function') ch.destroy();
    });
    rivalryRadarChart = null;
    rivalryEraChart = null;
    rivalryWpChart = null;
}

function renderRivalryCharts(detail) {
    destroyRivalryCharts();
    if (typeof Chart === 'undefined') return;

    const radarCanvas = document.getElementById('rivalry-salt-chart');
    if (radarCanvas && detail.breakdown) {
        const b = detail.breakdown;
        rivalryRadarChart = new Chart(radarCanvas.getContext('2d'), {
            type: 'radar',
            data: {
                labels: ['One-Score %', 'Overtime %', '4Q Collapse %', 'Top-5 Spoiler %', 'Blowout %'],
                datasets: [{
                    label: `${detail.name} Profile`,
                    data: [b.one_score_pct, b.overtime_pct * 3, b.collapse_4q_pct * 4, b.upset_spoiler_pct * 3, b.blowout_pct],
                    backgroundColor: 'rgba(147, 51, 234, 0.22)',
                    borderColor: '#9333EA',
                    pointBackgroundColor: '#4DFFBC',
                    pointBorderColor: '#0F172A',
                    borderWidth: 2,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { r: { beginAtZero: true, max: 100, ticks: { display: false } } }
            }
        });
    }

    const eraCanvas = document.getElementById('rivalry-era-chart');
    if (eraCanvas && Array.isArray(detail.eras) && detail.eras.length) {
        const recentEras = detail.eras.slice(-8);
        const colA = (cfbColors[detail.team_a]?.primary) || '#7C3AED';
        const colB = (cfbColors[detail.team_b]?.primary) || '#0EA5E9';
        rivalryEraChart = new Chart(eraCanvas.getContext('2d'), {
            type: 'bar',
            data: {
                labels: recentEras.map(e => e.decade),
                datasets: [
                    { label: detail.team_a, data: recentEras.map(e => e[detail.team_a] || 0), backgroundColor: colA, borderRadius: 4 },
                    { label: detail.team_b, data: recentEras.map(e => e[detail.team_b] || 0), backgroundColor: colB, borderRadius: 4 },
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11, weight: 'bold' } } } },
                scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
            }
        });
    }

    const wpCanvas = document.getElementById('rivalry-wp-chart');
    const vaultGames = detail.vault_games || [];
    const activeGame = vaultGames[activeVaultGameIdx];
    const pts = activeGame?.wp_curve?.points || [];
    if (wpCanvas && pts.length) {
        rivalryWpChart = new Chart(wpCanvas.getContext('2d'), {
            type: 'line',
            data: {
                labels: pts.map((_, i) => `P${i + 1}`),
                datasets: [{
                    label: `${detail.team_a} Win Prob %`,
                    data: pts.map(pt => pt.wp),
                    borderColor: '#9333EA',
                    backgroundColor: 'rgba(147, 51, 234, 0.14)',
                    fill: true,
                    tension: 0.25,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            afterLabel: (ctx) => {
                                const pt = pts[ctx.dataIndex];
                                return pt ? [`Score: ${pt.sc}`, pt.txt.slice(0, 75)] : [];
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
}

async function renderRivalriesView() {
    const container = document.getElementById('lab-rivalries-view');
    if (!container) return;

    if (!rivalryIndexData) {
        container.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-500">Loading rivalry archives &amp; Salt Index...</div>`;
        try {
            await ensureRivalryIndexLoaded();
        } catch (err) {
            container.innerHTML = renderEmptyState('Rivalry Data Unavailable', 'Run scripts/build_rivalries.py to generate data/rivalries/.', 'swords');
            renderIcons();
            return;
        }
    }

    const list = rivalryIndexData.rivalries || [];
    if (!list.length) {
        container.innerHTML = renderEmptyState('No Rivalries Found', 'No rivalry summaries found.', 'swords');
        renderIcons();
        return;
    }

    const activeMeta = customRivalryPair || list.find(r => r.slug === activeRivalrySlug);
    const selTeamA = activeMeta?.teamA || activeMeta?.team_a || 'Georgia';
    const selTeamB = activeMeta?.teamB || activeMeta?.team_b || 'Georgia Tech';
    const buildSchoolOptions = (selectedTeam) => (typeof fbsSchools !== 'undefined' ? fbsSchools : []).map(s => `<option value="${highlightEscape(s)}" ${s === selectedTeam ? 'selected' : ''}>${highlightEscape(s)}</option>`).join('');
    const pickerPills = list.map(r => {
        const active = !customRivalryPair && r.slug === activeRivalrySlug;
        return `<button type="button" onclick="selectRivalrySlug(decodeURIComponent('${encodeURIComponent(r.slug)}'))" class="min-h-[44px] px-3.5 py-2 rounded-xl font-bold text-xs whitespace-nowrap transition-all duration-150 active:scale-[0.98] cursor-pointer border flex items-center gap-1.5 ${active ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">
            <span>${highlightEscape(r.name)}</span>
            <span class="font-mono text-[10px] px-1.5 py-0.5 rounded ${active ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-700'}">${r.salt_index}</span>
        </button>`;
    }).join('');

    const customPickerBar = `
        <div class="bg-white border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
            <span class="text-[11px] font-black uppercase tracking-wider text-slate-500">Any Two FBS Programs</span>
            <div class="flex flex-wrap items-center gap-2">
                <select id="rivalry-pick-a" aria-label="First FBS team" class="px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-bold text-slate-800">${buildSchoolOptions(selTeamA)}</select>
                <span class="text-xs font-black text-slate-400">VS</span>
                <select id="rivalry-pick-b" aria-label="Second FBS team" class="px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-bold text-slate-800">${buildSchoolOptions(selTeamB)}</select>
                <button type="button" onclick="applyCustomRivalryMatchup()" class="min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-all duration-150 active:scale-[0.98]">Compare</button>
            </div>
        </div>
    `;

    if (customRivalryPair) {
        const fb = buildCustomPairFallbackData(customRivalryPair.teamA, customRivalryPair.teamB);
        const colA = cfbColors[fb.team_a] || { primary: '#1E293B', secondary: '#FFFFFF' };
        const colB = cfbColors[fb.team_b] || { primary: '#334155', secondary: '#FFFFFF' };
        container.innerHTML = `
            <div class="space-y-4">
                <div class="overflow-x-auto no-scrollbar pb-1"><div class="flex items-center gap-2 min-w-max">${pickerPills}</div></div>
                ${customPickerBar}
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div class="rounded-2xl p-5 flex items-center gap-3 shadow-sm" style="background-color:${colA.primary}; color:${colA.secondary}">
                        ${renderTeamLogo(fb.team_a, 'w-12 h-12')}
                        <div><h4 class="text-xl font-black">${highlightEscape(fb.team_a)}</h4><p class="text-xs font-bold opacity-85">Record: ${highlightEscape(fb.recA)} • FPI ${fb.fpiA}</p></div>
                    </div>
                    <div class="rounded-2xl p-5 flex items-center gap-3 shadow-sm" style="background-color:${colB.primary}; color:${colB.secondary}">
                        ${renderTeamLogo(fb.team_b, 'w-12 h-12')}
                        <div><h4 class="text-xl font-black">${highlightEscape(fb.team_b)}</h4><p class="text-xs font-bold opacity-85">Record: ${highlightEscape(fb.recB)} • FPI ${fb.fpiB}</p></div>
                    </div>
                </div>
                ${renderEmptyState('Non-Featured Matchup', 'Full 1869+ play-by-play Salt Index & Win-Probability Vault are pre-built for the 24 featured FBS rivalries above.', 'info')}
            </div>
        `;
        renderIcons();
        return;
    }

    let detail;
    try {
        detail = await fetchRivalryDetail(activeRivalrySlug);
    } catch (err) {
        container.innerHTML = renderEmptyState('Could Not Load Rivalry', err.message, 'alert-circle');
        renderIcons();
        return;
    }

    const colA = cfbColors[detail.team_a] || { primary: '#0F172A', secondary: '#FFFFFF' };
    const colB = cfbColors[detail.team_b] || { primary: '#1E293B', secondary: '#FFFFFF' };
    const winsA = detail.record?.[detail.team_a] || 0;
    const winsB = detail.record?.[detail.team_b] || 0;
    const ties = detail.record?.ties || 0;
    const trailingTeam = winsA < winsB ? detail.team_a : (winsB < winsA ? detail.team_b : detail.team_a);
    const deficit = Math.abs(winsA - winsB);

    const vaultGames = detail.vault_games || [];
    if (activeVaultGameIdx >= vaultGames.length) activeVaultGameIdx = 0;
    const curVault = vaultGames[activeVaultGameIdx];

    const vaultPills = vaultGames.map((vg, i) => `
        <button type="button" onclick="selectVaultGame(${i})" class="min-h-[44px] px-3.5 py-2 rounded-lg font-bold text-xs whitespace-nowrap cursor-pointer transition-all duration-150 active:scale-[0.98] border ${i === activeVaultGameIdx ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">
            ${vg.season}: ${vg.away_points}-${vg.home_points} (${vg.salt_points} Salt)
        </button>
    `).join('');

    container.innerHTML = `
        <div class="space-y-4">
            <div class="overflow-x-auto no-scrollbar pb-1">
                <div class="flex items-center gap-2 min-w-max">${pickerPills}</div>
            </div>
            ${customPickerBar}

            <!-- Tale of the Tape Hero -->
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white shadow-md">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                        <span class="text-[10px] font-black uppercase tracking-widest text-purple-400">${detail.games_played} All-Time Meetings</span>
                        <h3 class="text-xl sm:text-2xl font-black">${highlightEscape(detail.name)}</h3>
                    </div>
                    <div class="px-3.5 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-center">
                        <div class="text-[10px] font-black uppercase tracking-wider text-rose-300">Salt Index</div>
                        <div class="text-2xl font-black font-mono text-white">${detail.salt_index}<span class="text-xs text-rose-300">/100</span></div>
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div class="rounded-xl p-4 flex items-center justify-between gap-3" style="background-color:${colA.primary}; color:${colA.secondary}">
                        <div class="flex items-center gap-3 min-w-0">
                            ${renderTeamLogo(detail.team_a, 'w-12 h-12')}
                            <div class="min-w-0">
                                <div class="font-black text-lg truncate">${highlightEscape(detail.team_a)}</div>
                                <div class="text-xs font-bold opacity-85">${detail.point_diff_a >= 0 ? `+${detail.point_diff_a}` : detail.point_diff_a} Pt Diff</div>
                            </div>
                        </div>
                        <div class="text-3xl font-black font-mono">${winsA}</div>
                    </div>
                    <div class="rounded-xl p-4 flex items-center justify-between gap-3" style="background-color:${colB.primary}; color:${colB.secondary}">
                        <div class="flex items-center gap-3 min-w-0">
                            ${renderTeamLogo(detail.team_b, 'w-12 h-12')}
                            <div class="min-w-0">
                                <div class="font-black text-lg truncate">${highlightEscape(detail.team_b)}</div>
                                <div class="text-xs font-bold opacity-85">${detail.point_diff_a <= 0 ? `+${Math.abs(detail.point_diff_a)}` : `-${detail.point_diff_a}`} Pt Diff</div>
                            </div>
                        </div>
                        <div class="text-3xl font-black font-mono">${winsB}</div>
                    </div>
                </div>
                <div class="flex flex-wrap items-center gap-3 mt-3 text-xs font-bold text-slate-300">
                    ${ties ? `<span>Ties: ${ties}</span>` : ''}
                    ${detail.current_streak?.team ? `<span>Active Streak: <b class="text-[#4DFFBC]">${highlightEscape(detail.current_streak.team)} (${detail.current_streak.length})</b></span>` : ''}
                    <span>One-Score Games: <b>${detail.breakdown?.one_score_pct ?? 0}%</b></span>
                    <span>4Q 14+ Comebacks: <b>${detail.breakdown?.collapse_4q_pct ?? 0}%</b></span>
                </div>
            </div>

            <!-- Charts Row: Salt Breakdown + Decade Era Splits -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                    <h4 class="font-black text-sm text-slate-900 mb-1">Salt Index Breakdown</h4>
                    <p class="text-xs text-slate-500 mb-3">Close finishes, OT chaos, 4th-quarter collapses, and ranked spoilers vs. blowouts.</p>
                    <div class="h-60 relative"><canvas id="rivalry-salt-chart"></canvas></div>
                </div>
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                    <h4 class="font-black text-sm text-slate-900 mb-1">Decade-by-Decade Series Control</h4>
                    <p class="text-xs text-slate-500 mb-3">Wins per decade across recent rivalry eras.</p>
                    <div class="h-60 relative"><canvas id="rivalry-era-chart"></canvas></div>
                </div>
            </div>

            <!-- Win-Probability Collapse Vault -->
            <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
                <div>
                    <h4 class="font-black text-base text-slate-900">Win-Probability Collapse Vault (2004–Present)</h4>
                    <p class="text-xs text-slate-500">Top heartbreaking games ranked by Salt score. Hover points to inspect the exact play-by-play swing.</p>
                </div>
                ${vaultGames.length ? `
                    <div class="overflow-x-auto no-scrollbar pb-1"><div class="flex items-center gap-2 min-w-max">${vaultPills}</div></div>
                    ${curVault ? `
                        <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div class="font-black text-slate-900">${curVault.date}: ${highlightEscape(curVault.away)} ${curVault.away_points} @ ${highlightEscape(curVault.home)} ${curVault.home_points}</div>
                            <div class="flex flex-wrap gap-1.5">
                                ${(curVault.tags || []).map(t => `<span class="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-black text-[10px] uppercase">${highlightEscape(t)}</span>`).join('')}
                            </div>
                        </div>
                        ${curVault.wp_curve?.swing_play ? `
                            <div class="bg-purple-50 border border-purple-200 rounded-xl p-3 text-xs text-purple-950">
                                <span class="font-black uppercase text-[10px] tracking-wider text-purple-700 block mb-0.5">Peak Swing Play (${curVault.wp_curve.max_swing_pct}% Win Prob Shift • Score ${highlightEscape(curVault.wp_curve.swing_play.score)})</span>
                                <span class="font-semibold">${highlightEscape(curVault.wp_curve.swing_play.text)}</span>
                            </div>
                        ` : ''}
                        <div class="h-56 relative">${curVault.wp_curve?.points?.length ? '<canvas id="rivalry-wp-chart"></canvas>' : '<div class="h-full flex items-center justify-center text-xs font-bold text-slate-400">Play-by-play win probability data unavailable for this game.</div>'}</div>
                    ` : ''}
                ` : '<p class="text-xs text-slate-500">No modern collapse games cached for this rivalry yet.</p>'}
            </div>

            <!-- Series Deficit Simulator -->
            <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div>
                        <h4 class="font-black text-base text-slate-900">Series Deficit Simulator</h4>
                        <p class="text-xs text-slate-500">Project when <b>${highlightEscape(trailingTeam)}</b> catches up based on annual meetings.</p>
                    </div>
                    <span class="px-2.5 py-1 rounded-lg bg-slate-100 font-mono font-black text-xs text-slate-700">Current Gap: ${deficit}</span>
                </div>
                <input id="rivalry-deficit-slider" type="range" min="1" max="${Math.max(15, deficit + 5)}" value="${Math.max(1, deficit)}" oninput="updateSeriesDeficitSimulation(decodeURIComponent('${encodeURIComponent(trailingTeam)}'), ${deficit})" class="w-full accent-purple-600 cursor-pointer my-2">
                <p id="rivalry-deficit-output" class="text-xs sm:text-sm font-semibold text-slate-700 mt-1"></p>
            </div>
        </div>
    `;

    updateSeriesDeficitSimulation(trailingTeam, deficit);
    renderRivalryCharts(detail);
    renderIcons();
}
