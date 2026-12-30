// ==========================================
// 12-TEAM CFP WHAT-IF MONTE CARLO & BLIND RESUME SIMULATOR
// ==========================================

let cfpSimDataset = null;
let playoffSubMode = 'bracket'; // 'bracket' | 'whatif' | 'blind'
let cfpForcedGames = {}; // { game_id: 'home' | 'away' }
let blindResumeCards = [];
let blindResumeRevealed = false;
let blindSortableInstance = null;

async function ensureCfpSimLoaded() {
    if (cfpSimDataset) return cfpSimDataset;
    const res = await fetch('data/cfp_simulations.json');
    if (!res.ok) throw new Error(`Failed to load cfp_simulations.json (${res.status})`);
    cfpSimDataset = await res.json();
    return cfpSimDataset;
}

function switchPlayoffSubMode(mode) {
    playoffSubMode = mode;
    const map = {
        bracket: ['playoff-summary', 'playoff-content', 'playoff-save-bar'],
        whatif: ['playoffs-whatif-view'],
        blind: ['playoffs-blind-view'],
    };
    Object.entries(map).forEach(([m, ids]) => {
        ids.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.toggle('hidden', m !== mode);
        });
        const btn = document.getElementById(`playoff-mode-${m}`);
        if (btn) {
            btn.className = m === mode
                ? 'px-3 py-1.5 rounded-lg font-bold text-xs bg-purple-600 text-white shadow-sm cursor-pointer'
                : 'px-3 py-1.5 rounded-lg font-bold text-xs text-slate-300 hover:text-white cursor-pointer';
        }
    });

    if (mode === 'whatif') renderWhatIfMonteCarloView();
    if (mode === 'blind') renderBlindResumeView();
    if (mode === 'bracket' && typeof renderPlayoffs === 'function') renderPlayoffs();
    renderIcons();
}

function toggleWhatIfOutcome(gameId, side) {
    if (cfpForcedGames[gameId] === side) delete cfpForcedGames[gameId];
    else cfpForcedGames[gameId] = side;
    renderWhatIfMonteCarloView();
}

function resetWhatIfOutcomes() {
    cfpForcedGames = {};
    renderWhatIfMonteCarloView();
}

function computeCombinedWhatIfOdds(dataset) {
    const base = (dataset.baseline || []).map(r => ({ ...r }));
    const forcedEntries = Object.entries(cfpForcedGames);
    if (!forcedEntries.length) return base;

    const scenarios = dataset.scenarios || [];
    if (forcedEntries.length === 1) {
        const [gid, side] = forcedEntries[0];
        const sc = scenarios.find(s => String(s.game_id) === String(gid));
        const slice = sc ? (side === 'home' ? sc.if_home_wins : sc.if_away_wins) : null;
        if (slice) {
            base.forEach(r => {
                if (slice[r.team]) {
                    r.playoff_pct = slice[r.team][0];
                    r.bye_pct = slice[r.team][1];
                    r.title_pct = slice[r.team][2];
                } else {
                    r.playoff_pct = 0;
                    r.bye_pct = 0;
                    r.title_pct = 0;
                }
            });
            return base.sort((a, b) => b.playoff_pct - a.playoff_pct || b.title_pct - a.title_pct);
        }
    }

    // Multi-toggle multiplicative log-odds / delta blending
    const baseMap = new Map(base.map(r => [r.team, { p: r.playoff_pct, b: r.bye_pct, t: r.title_pct }]));
    const accum = new Map(base.map(r => [r.team, { dp: 0, db: 0, dt: 0 }]));

    forcedEntries.forEach(([gid, side]) => {
        const sc = scenarios.find(s => String(s.game_id) === String(gid));
        const slice = sc ? (side === 'home' ? sc.if_home_wins : sc.if_away_wins) : null;
        if (!slice) return;
        base.forEach(r => {
            const b0 = baseMap.get(r.team);
            const cur = slice[r.team] || [0, 0, 0];
            const acc = accum.get(r.team);
            acc.dp += (cur[0] - b0.p);
            acc.db += (cur[1] - b0.b);
            acc.dt += (cur[2] - b0.t);
        });
    });

    base.forEach(r => {
        const acc = accum.get(r.team);
        r.playoff_pct = Math.max(0, Math.min(100, Number((r.playoff_pct + acc.dp).toFixed(1))));
        r.bye_pct = Math.max(0, Math.min(100, Number((r.bye_pct + acc.db).toFixed(1))));
        r.title_pct = Math.max(0, Math.min(100, Number((r.title_pct + acc.dt).toFixed(1))));
    });
    return base.sort((a, b) => b.playoff_pct - a.playoff_pct || b.title_pct - a.title_pct);
}

async function renderWhatIfMonteCarloView() {
    const container = document.getElementById('playoffs-whatif-view');
    if (!container) return;

    if (!cfpSimDataset) {
        container.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-500">Loading 10,000-trial CFP Monte Carlo scenarios...</div>`;
        try {
            await ensureCfpSimLoaded();
        } catch (err) {
            container.innerHTML = renderEmptyState('Simulation Data Unavailable', 'Run scripts/run_cfp_monte_carlo.py to generate data/cfp_simulations.json.', 'cpu');
            renderIcons();
            return;
        }
    }

    const oddsRows = computeCombinedWhatIfOdds(cfpSimDataset);
    const baseByTeam = new Map((cfpSimDataset.baseline || []).map(r => [r.team, r.playoff_pct]));
    const scenarios = cfpSimDataset.scenarios || [];
    const top12 = oddsRows.slice(0, 12);

    container.innerHTML = `
        <div class="space-y-4">
            <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                        <h3 class="font-black text-base text-slate-900">Interactive What-If Scenarios (${cfpSimDataset.n_sims.toLocaleString()} Monte Carlo Trials)</h3>
                        <p class="text-xs text-slate-500">Click either side of a marquee matchup to lock the outcome and recalculate all 12 CFP seeds &amp; title odds.</p>
                    </div>
                    ${Object.keys(cfpForcedGames).length ? `<button type="button" onclick="resetWhatIfOutcomes()" class="min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer transition-all active:scale-[0.98]">Reset Locks (${Object.keys(cfpForcedGames).length})</button>` : ''}
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    ${scenarios.map(sc => {
                        const forced = cfpForcedGames[sc.game_id];
                        return `<div class="border border-slate-200 rounded-xl p-2.5 bg-slate-50 space-y-1.5">
                            <div class="flex items-center justify-between text-[10px] font-black uppercase text-slate-400">
                                <span>Wk ${sc.week || '-'} ${sc.notes ? `• ${highlightEscape(sc.notes.slice(0, 22))}` : ''}</span>
                                <span>Home ${sc.home_win_odds}%</span>
                            </div>
                            <div class="grid grid-cols-2 gap-1.5">
                                <button type="button" onclick="toggleWhatIfOutcome('${sc.game_id}', 'away')" class="min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-black flex items-center gap-1.5 truncate border transition-all duration-150 active:scale-[0.98] cursor-pointer ${forced === 'away' ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100'}">
                                    ${renderTeamLogo(sc.away, 'w-4 h-4')}
                                    <span class="truncate">${highlightEscape(sc.away)}</span>
                                </button>
                                <button type="button" onclick="toggleWhatIfOutcome('${sc.game_id}', 'home')" class="min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-black flex items-center gap-1.5 truncate border transition-all duration-150 active:scale-[0.98] cursor-pointer ${forced === 'home' ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100'}">
                                    ${renderTeamLogo(sc.home, 'w-4 h-4')}
                                    <span class="truncate">${highlightEscape(sc.home)}</span>
                                </button>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>

            <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
                <h4 class="font-black text-sm text-slate-900 mb-3">Projected 12-Team CFP Field &amp; Title Probabilities</h4>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs sm:text-sm">
                        <thead class="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                            <tr>
                                <th class="p-2.5">Seed</th>
                                <th class="p-2.5">Program</th>
                                <th class="p-2.5">Rec</th>
                                <th class="p-2.5 text-right">Make CFP</th>
                                <th class="p-2.5 text-right">Bye (1–4)</th>
                                <th class="p-2.5 text-right">Win Title</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${oddsRows.slice(0, 18).map((r, idx) => {
                                const inField = idx < 12;
                                const baseP = baseByTeam.get(r.team) ?? r.playoff_pct;
                                const diff = Number((r.playoff_pct - baseP).toFixed(1));
                                const diffTag = diff > 0 ? `<span class="text-emerald-600 font-bold text-[10px] ml-1">(+${diff}%)</span>` : (diff < 0 ? `<span class="text-rose-600 font-bold text-[10px] ml-1">(${diff}%)</span>` : '');
                                return `<tr class="${inField ? 'bg-emerald-50/30' : 'opacity-75'} hover:bg-slate-50">
                                    <td class="p-2.5 font-mono font-black ${inField ? 'text-purple-700' : 'text-slate-400'}">${idx + 1}</td>
                                    <td class="p-2.5 font-black text-slate-900">
                                        <div class="flex items-center gap-2">
                                            ${renderTeamLogo(r.team, 'w-6 h-6')}
                                            <span>${highlightEscape(r.team)}</span>
                                            ${idx < 4 ? '<span class="px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 text-[9px] font-black uppercase">BYE</span>' : ''}
                                        </div>
                                    </td>
                                    <td class="p-2.5 font-mono text-xs font-bold text-slate-500">${highlightEscape(r.record)}</td>
                                    <td class="p-2.5 text-right font-mono font-black text-slate-900">${r.playoff_pct}%${diffTag}</td>
                                    <td class="p-2.5 text-right font-mono font-bold text-slate-600">${r.bye_pct}%</td>
                                    <td class="p-2.5 text-right font-mono font-black text-purple-700">${r.title_pct}%</td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    renderIcons();
}

function initBlindResumePool(count = 8) {
    const pool = (cfpSimDataset?.blind_resume_pool || []).slice(0, Math.min(12, count));
    // Shuffle deterministically-ish on reset so users don't just see 1..8 pre-sorted
    const shuffled = pool.slice().sort(() => Math.random() - 0.5);
    const letters = 'ABCDEFGHIJKL';
    blindResumeCards = shuffled.map((item, idx) => ({
        ...item,
        alias: `Team ${letters[idx]}`,
    }));
    blindResumeRevealed = false;
}

function moveBlindResumeCard(idx, dir) {
    if (blindResumeRevealed) return;
    const target = idx + dir;
    if (target < 0 || target >= blindResumeCards.length) return;
    [blindResumeCards[idx], blindResumeCards[target]] = [blindResumeCards[target], blindResumeCards[idx]];
    renderBlindResumeView();
}

function revealBlindResume() {
    // Capture current SortableJS DOM order before flipping
    const listEl = document.getElementById('blind-resume-list');
    if (listEl) {
        const orderedAliases = Array.from(listEl.children).map(el => el.getAttribute('data-alias'));
        const byAlias = new Map(blindResumeCards.map(c => [c.alias, c]));
        const reordered = orderedAliases.map(a => byAlias.get(a)).filter(Boolean);
        if (reordered.length === blindResumeCards.length) blindResumeCards = reordered;
    }
    blindResumeRevealed = true;
    renderBlindResumeView();

    // Save Committee Alignment Score to RTDB if signed in
    const score = computeCommitteeAlignmentScore(blindResumeCards);
    if (typeof currentUser !== 'undefined' && currentUser && typeof db !== 'undefined') {
        try {
            db.ref('blind_resume/' + currentUser).set({
                alignment_score: score,
                order: blindResumeCards.map(c => c.team),
                updated_at: new Date().toISOString(),
            });
        } catch (e) {}
    }
}

function resetBlindResumeTest() {
    initBlindResumePool(8);
    renderBlindResumeView();
}

function computeCommitteeAlignmentScore(cards) {
    if (!cards.length) return 0;
    const committeeSorted = cards.slice().sort((a, b) => (a.cfp_rank || a.ap_rank || 99) - (b.cfp_rank || b.ap_rank || 99));
    const committeeIdx = new Map(committeeSorted.map((c, i) => [c.team, i]));
    let totalErr = 0;
    const n = cards.length;
    cards.forEach((c, userPos) => {
        totalErr += Math.abs(userPos - (committeeIdx.get(c.team) ?? userPos));
    });
    const maxErr = (n * n) / 2;
    return Math.max(0, Math.round(100 * (1 - totalErr / Math.max(1, maxErr))));
}

async function renderBlindResumeView() {
    const container = document.getElementById('playoffs-blind-view');
    if (!container) return;

    if (!cfpSimDataset) {
        container.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-500">Loading anonymized contender resumes...</div>`;
        try {
            await ensureCfpSimLoaded();
        } catch (err) {
            container.innerHTML = renderEmptyState('Blind Resume Unavailable', 'Run scripts/run_cfp_monte_carlo.py to build resume metrics.', 'eye-off');
            renderIcons();
            return;
        }
    }

    if (!blindResumeCards.length) initBlindResumePool(8);

    const alignment = blindResumeRevealed ? computeCommitteeAlignmentScore(blindResumeCards) : null;

    container.innerHTML = `
        <div class="space-y-4">
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 class="text-base sm:text-lg font-black">Blind Resume Mode (Zero Logo Bias)</h3>
                    <p class="text-xs text-slate-400">Drag and rank these anonymized contenders strictly on Record, SOR, Game Control, Top-25 Wins, and Worst Loss, then Reveal.</p>
                </div>
                <div class="flex items-center gap-2">
                    ${blindResumeRevealed ? `<span class="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-[#4DFFBC] font-black text-xs">Committee Alignment: ${alignment}%</span>` : ''}
                    ${!blindResumeRevealed
                        ? `<button type="button" onclick="revealBlindResume()" class="min-h-[44px] px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs uppercase tracking-wider cursor-pointer shadow-sm transition-all duration-150 active:scale-[0.98]">Reveal Identities</button>`
                        : `<button type="button" onclick="resetBlindResumeTest()" class="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer border border-slate-700 transition-all duration-150 active:scale-[0.98]">New Shuffle</button>`}
                </div>
            </div>

            <div id="blind-resume-list" class="space-y-2.5">
                ${blindResumeCards.map((c, idx) => {
                    const colors = cfbColors[c.team] || { primary: '#0F172A', secondary: '#FFFFFF' };
                    return `<div data-alias="${highlightEscape(c.alias)}" class="flip-card ${blindResumeRevealed ? 'flipped' : ''} ${!blindResumeRevealed ? 'cursor-grab' : ''}">
                        <div class="flip-card-inner">
                            <!-- Front (Blind Resume) -->
                            <div class="flip-face flip-front bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
                                <div class="flex items-center gap-3 min-w-0">
                                    <span class="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono font-black text-sm flex items-center justify-center shrink-0">#${idx + 1}</span>
                                    <div>
                                        <div class="font-black text-sm sm:text-base text-slate-900">${highlightEscape(c.alias)} <span class="text-xs font-mono text-purple-700 ml-1">(${highlightEscape(c.record)})</span></div>
                                        <div class="flex flex-wrap gap-2 mt-1 text-[11px] font-bold text-slate-600">
                                            <span>SOR: <b>#${c.sor ?? '-'}</b></span>
                                            <span>• Game Control: <b>#${c.game_control ?? '-'}</b></span>
                                            <span>• SOS: <b>#${c.sos ?? '-'}</b></span>
                                            <span>• T25 Wins: <b>${c.top25_wins}</b></span>
                                            <span>• Worst Loss: <b>${highlightEscape(c.worst_loss)}</b></span>
                                        </div>
                                    </div>
                                </div>
                                ${!blindResumeRevealed ? `
                                    <div class="flex items-center gap-1 shrink-0">
                                        ${idx > 0 ? `<button type="button" onclick="moveBlindResumeCard(${idx}, -1)" class="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer active:scale-[0.98]" aria-label="Move up"><i data-lucide="chevron-up" class="w-4 h-4"></i></button>` : ''}
                                        ${idx < blindResumeCards.length - 1 ? `<button type="button" onclick="moveBlindResumeCard(${idx}, 1)" class="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer active:scale-[0.98]" aria-label="Move down"><i data-lucide="chevron-down" class="w-4 h-4"></i></button>` : ''}
                                    </div>
                                ` : ''}
                            </div>

                            <!-- Back (Revealed Identity) -->
                            <div class="flip-face flip-back rounded-xl p-3.5 sm:p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 border border-black/10" style="background-color:${colors.primary}; color:${colors.secondary}">
                                <div class="flex items-center gap-3 min-w-0">
                                    <span class="w-8 h-8 rounded-lg bg-black/25 font-mono font-black text-sm flex items-center justify-center shrink-0">#${idx + 1}</span>
                                    ${renderTeamLogo(c.team, 'w-9 h-9')}
                                    <div>
                                        <div class="font-black text-sm sm:text-base">${highlightEscape(c.team)} <span class="opacity-85 text-xs font-mono">(${highlightEscape(c.record)} • ${highlightEscape(c.conf)})</span></div>
                                        <div class="text-[11px] font-bold opacity-85">Your Rank: #${idx + 1} vs. CFP Committee: #${c.cfp_rank ?? c.ap_rank ?? 'NR'} • SOR #${c.sor ?? '-'}</div>
                                    </div>
                                </div>
                                <span class="text-xs font-black px-2.5 py-1 rounded-lg bg-black/25">${highlightEscape(c.alias)}</span>
                            </div>
                        </div>
                    </div>`;
                }).join('')}
            </div>
        </div>
    `;

    if (blindSortableInstance) {
        try { blindSortableInstance.destroy(); } catch (e) {}
        blindSortableInstance = null;
    }
    const listEl = document.getElementById('blind-resume-list');
    if (listEl && !blindResumeRevealed && typeof Sortable !== 'undefined') {
        blindSortableInstance = Sortable.create(listEl, {
            animation: 180,
            onEnd: () => {
                const orderedAliases = Array.from(listEl.children).map(el => el.getAttribute('data-alias'));
                const byAlias = new Map(blindResumeCards.map(c => [c.alias, c]));
                const reordered = orderedAliases.map(a => byAlias.get(a)).filter(Boolean);
                if (reordered.length === blindResumeCards.length) {
                    blindResumeCards = reordered;
                    renderBlindResumeView();
                }
            }
        });
    }
    renderIcons();
}
