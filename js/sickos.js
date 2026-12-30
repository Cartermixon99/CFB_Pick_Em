// ==========================================
// SICKOS GAME-OF-THE-WEEK & LIVE CHAOS TRACKER
// ==========================================

let sickosSlateDataset = null;
let sickosLiveFeed = null;
let sickosListenerAttached = false;
let sickosActiveSubView = 'slate'; // 'slate' | 'standings'
let sickosClientScoreMap = new Map();

async function ensureSickosLoaded() {
    if (!sickosListenerAttached && typeof db !== 'undefined') {
        sickosListenerAttached = true;
        try {
            db.ref('live_feeds/sickos').on('value', (snap) => {
                const val = snap.val();
                if (val) {
                    sickosLiveFeed = val;
                    const sec = document.getElementById('chaos-sickos-view');
                    if (sec && !sec.classList.contains('hidden')) renderSickosView();
                }
            }, () => {});
        } catch (e) {}
    }

    if (!sickosSlateDataset) {
        try {
            const res = await fetch('data/sickos_slate.json');
            if (res.ok) sickosSlateDataset = await res.json();
        } catch (e) {}
    }
    if (!sickosLiveFeed) {
        try {
            const res = await fetch('data/sickos_live.json');
            if (res.ok) sickosLiveFeed = await res.json();
        } catch (e) {}
    }
}

function computeClientSickosScore(game) {
    if (!game) return null;
    const home = cleanTeamName(game.home);
    const away = cleanTeamName(game.away);
    const cacheKey = `${home}|${away}|${game.spread}|${game.overUnder}`;
    if (sickosClientScoreMap.has(cacheKey)) return sickosClientScoreMap.get(cacheKey);

    const academies = new Set(['Army', 'Navy', 'Air Force']);
    let score = 28;
    const reasons = [];

    const absSpread = Number.isFinite(game.spread) ? Math.abs(game.spread) : null;
    const ou = Number.isFinite(game.overUnder) ? game.overUnder : null;

    if (absSpread !== null && absSpread <= 3.5) {
        score += 22;
        reasons.push(`Tight spread (${absSpread.toFixed(1)})`);
    } else if (absSpread !== null && absSpread <= 7) {
        score += 10;
    }

    if (ou !== null && ou <= 43.5) {
        score += 26;
        reasons.push(`Rock-fight O/U (${ou.toFixed(1)})`);
    } else if (ou !== null && ou <= 48.5) {
        score += 12;
    }

    if (academies.has(home) || academies.has(away)) {
        score += 16;
        reasons.push('Service Academy Triple-Option');
    }

    // Turnover & low-scoring proxy from ESPN_OFFENSIVE_STATS_FALLBACK if loaded
    if (typeof ESPN_OFFENSIVE_STATS_FALLBACK !== 'undefined') {
        const hStats = ESPN_OFFENSIVE_STATS_FALLBACK[`CFB_${home}`];
        const aStats = ESPN_OFFENSIVE_STATS_FALLBACK[`CFB_${away}`];
        if (hStats && aStats) {
            const avgPts = (Number(hStats[0] || 28) + Number(aStats[0] || 28)) / 2;
            const combInt = Number(hStats[6] || 2) + Number(aStats[6] || 2);
            if (avgPts <= 22) {
                score += 14;
                reasons.push('Low-scoring offenses');
            }
            if (combInt >= 6) {
                score += 10;
                reasons.push('Turnover prone QBs');
            }
        }
    }

    const result = {
        chaos_score: Math.min(99, Math.round(score)),
        reasons,
    };
    sickosClientScoreMap.set(cacheKey, result);
    return result;
}

function getSickosScoreForGame(game) {
    if (!game) return null;
    if (sickosSlateDataset && Array.isArray(sickosSlateDataset.slate)) {
        const home = cleanTeamName(game.home);
        const away = cleanTeamName(game.away);
        const found = sickosSlateDataset.slate.find(s =>
            (cleanTeamName(s.home) === home && cleanTeamName(s.away) === away) ||
            (String(s.game_id) === String(game.gameId))
        );
        if (found) return found;
    }
    return computeClientSickosScore(game);
}

function detectLiveChaosFromCfbGames() {
    const games = Object.values(cfbGamesByWeek || {}).flat();
    const liveAlerts = [];
    games.forEach(g => {
        const isLiveOrFinal = g.statusState === 'in' || g.isCompleted;
        if (!isLiveOrFinal) return;
        const h = Number(g.homeScore);
        const a = Number(g.awayScore);
        if (!Number.isFinite(h) || !Number.isFinite(a)) return;
        const triggers = [];
        if (g.period >= 4 && h <= 10 && a <= 10 && Math.abs(h - a) <= 3) {
            triggers.push({ code: 'LOW_SCORING_4Q', label: `Rock Fight ${a}-${h} in Q${g.period}` });
        }
        if (g.period >= 5) {
            triggers.push({ code: 'MULTI_OT', label: `${g.period - 4}OT Thriller` });
        }
        if (triggers.length) {
            liveAlerts.push({
                game_id: g.gameId,
                gameKey: g.gameKey,
                home: g.home,
                away: g.away,
                home_score: h,
                away_score: a,
                status_detail: g.statusDetail || (g.isCompleted ? 'Final' : `Q${g.period}`),
                state: g.statusState,
                triggers,
            });
        }
    });
    return liveAlerts;
}

function setSickosSubView(view) {
    sickosActiveSubView = view;
    renderSickosView();
}

async function pollLiveSickosInBrowser() {
    const btn = document.getElementById('sickos-refresh-btn');
    if (btn) btn.classList.add('animate-pulse');
    try {
        const res = await fetch('https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?groups=80');
        if (res.ok) {
            const sb = await res.json();
            const alerts = [];
            for (const ev of (sb.events || [])) {
                const comp = ev.competitions?.[0];
                if (!comp || comp.status?.type?.state === 'pre') continue;
                const comps = comp.competitors || [];
                const homeC = comps.find(c => c.homeAway === 'home') || comps[0];
                const awayC = comps.find(c => c.homeAway === 'away') || comps[1];
                const hScore = Number(homeC?.score || 0);
                const aScore = Number(awayC?.score || 0);
                const period = Number(comp.status?.period || 0);
                const triggers = [];
                if (period >= 4 && hScore <= 10 && aScore <= 10 && Math.abs(hScore - aScore) <= 3) {
                    triggers.push({ code: 'LOW_SCORING_4Q', label: `Rock Fight ${aScore}-${hScore} in Q${period}` });
                }
                if (period >= 5) triggers.push({ code: 'MULTI_OT', label: `${period - 4}OT Chaos` });
                if (triggers.length) {
                    alerts.push({
                        game_id: ev.id,
                        home: cleanTeamName(homeC?.team?.location || ''),
                        away: cleanTeamName(awayC?.team?.location || ''),
                        home_score: hScore,
                        away_score: aScore,
                        status_detail: comp.status?.type?.shortDetail || '',
                        state: comp.status?.type?.state,
                        triggers,
                    });
                }
            }
            if (alerts.length) {
                sickosLiveFeed = { updated_at: new Date().toISOString(), alerts };
            }
        }
    } catch (e) {}
    if (btn) btn.classList.remove('animate-pulse');
    renderSickosView();
}

async function renderSickosView() {
    const container = document.getElementById('chaos-sickos-view');
    if (!container) return;

    await ensureSickosLoaded();

    const weekNum = (typeof actualCurrentWeek !== 'undefined' && actualCurrentWeek) ? actualCurrentWeek : 1;
    let slateRows = (sickosSlateDataset && Array.isArray(sickosSlateDataset.slate) && sickosSlateDataset.slate.length)
        ? sickosSlateDataset.slate
        : null;

    if (!slateRows) {
        const weekGames = (cfbGamesByWeek && cfbGamesByWeek[weekNum]) ? cfbGamesByWeek[weekNum] : [];
        slateRows = weekGames.map(g => {
            const calc = computeClientSickosScore(g) || { chaos_score: 30, reasons: [] };
            return {
                game_id: g.gameId,
                gameKey: g.gameKey,
                week: weekNum,
                home: g.home,
                away: g.away,
                spread: g.spread,
                over_under: g.overUnder,
                completed: g.isCompleted,
                home_points: g.homeScore,
                away_points: g.awayScore,
                chaos_score: calc.chaos_score,
                reasons: calc.reasons,
            };
        }).sort((a, b) => b.chaos_score - a.chaos_score).slice(0, 25);
    }

    const rtdbAlerts = (sickosLiveFeed && Array.isArray(sickosLiveFeed.alerts)) ? sickosLiveFeed.alerts : [];
    const fallbackAlerts = detectLiveChaosFromCfbGames();
    const mergedAlertsMap = new Map();
    [...rtdbAlerts, ...fallbackAlerts].forEach(a => {
        const id = String(a.game_id || `${a.away}@${a.home}`);
        if (!mergedAlertsMap.has(id)) mergedAlertsMap.set(id, a);
    });
    const activeAlerts = Array.from(mergedAlertsMap.values());

    const liveFeedHTML = `
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#FF4D4D] animate-ping"></span>
                    <h3 class="text-base sm:text-lg font-black tracking-tight">Live Chaos RedZone Feed</h3>
                </div>
                <button id="sickos-refresh-btn" type="button" onclick="pollLiveSickosInBrowser()" class="min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer transition-all duration-150 active:scale-[0.98]">
                    <i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-[#4DFFBC]"></i> Poll Live Chaos
                </button>
            </div>
            ${activeAlerts.length
                ? `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${activeAlerts.map(a => {
                    const gKey = a.gameKey || [a.away, a.home].sort().join(' vs ');
                    return `<div class="bg-slate-950/90 border border-rose-500/40 rounded-xl p-3.5 flex flex-col gap-2">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-[10px] font-black uppercase tracking-wider text-rose-400">${highlightEscape(a.status_detail || 'LIVE')}</span>
                            ${renderGameSummaryBtn(gKey, { size: 'xs' })}
                        </div>
                        <div class="flex items-center justify-between font-black text-sm">
                            <div class="flex items-center gap-2">${renderTeamLogo(a.away, 'w-6 h-6')}<span>${highlightEscape(a.away)}</span></div>
                            <span class="font-mono text-base text-[#4DFFBC]">${highlightEscape(String(a.away_score))} - ${highlightEscape(String(a.home_score))}</span>
                            <div class="flex items-center gap-2"><span>${highlightEscape(a.home)}</span>${renderTeamLogo(a.home, 'w-6 h-6')}</div>
                        </div>
                        <div class="flex flex-wrap gap-1.5">
                            ${(a.triggers || []).map(tr => `<span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-black uppercase">${highlightEscape(tr.label)}</span>`).join('')}
                        </div>
                    </div>`;
                }).join('')}</div>`
                : `<p class="text-xs text-slate-400 font-semibold">No active 4Q rock fights, safeties, or multi-OT thrillers detected on the current live scoreboard. Triggers appear automatically during Saturday chaos.</p>`}
        </div>
    `;

    const slateHTML = slateRows.length
        ? `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${slateRows.map((g, idx) => {
                const score = Number(g.chaos_score || 0);
                const badgeTone = score >= 75 ? 'bg-rose-100 text-rose-700 border-rose-200' : (score >= 55 ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-slate-100 text-slate-700 border-slate-200');
                const barColor = score >= 75 ? 'bg-[#FF4D4D]' : (score >= 55 ? 'bg-amber-500' : 'bg-purple-600');
                const gKey = g.gameKey || [g.away, g.home].sort().join(' vs ');
                return `<div class="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col gap-3">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-400">#${idx + 1} Sickos Watch • Wk ${g.week || weekNum}</span>
                        <span class="px-2.5 py-0.5 rounded-full border text-xs font-black font-mono ${badgeTone}">${score}/100 CHAOS</span>
                    </div>
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0 flex-1">
                            ${renderTeamLogo(g.away, 'w-7 h-7')}
                            <span class="font-black text-sm text-slate-900 truncate">${highlightEscape(g.away)}</span>
                        </div>
                        <span class="text-[10px] font-black uppercase text-slate-400 px-1">@</span>
                        <div class="flex items-center justify-end gap-2 min-w-0 flex-1">
                            <span class="font-black text-sm text-slate-900 truncate text-right">${highlightEscape(g.home)}</span>
                            ${renderTeamLogo(g.home, 'w-7 h-7')}
                        </div>
                    </div>
                    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full ${barColor} rounded-full transition-all" style="width:${Math.min(100, Math.max(5, score))}%"></div>
                    </div>
                    <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div class="flex flex-wrap gap-1.5">
                            ${(g.reasons || []).map(r => `<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">${highlightEscape(r)}</span>`).join('')}
                            ${Number.isFinite(g.over_under) ? `<span class="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-mono font-bold">O/U ${g.over_under}</span>` : ''}
                        </div>
                        ${renderGameInfoBtn(gKey, !g.completed, { size: 'xs' })}
                    </div>
                </div>`;
            }).join('')}
        </div>`
        : renderEmptyState('No Sickos Slate Ready', 'Run scripts/build_sickos_slate.py or wait for ESPN schedule load.', 'flame');

    const standingsRows = (sickosSlateDataset && Array.isArray(sickosSlateDataset.standings)) ? sickosSlateDataset.standings : [];
    const standingsHTML = standingsRows.length
        ? `<div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs sm:text-sm">
                    <thead class="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                        <tr>
                            <th class="p-3">#</th>
                            <th class="p-3">Program</th>
                            <th class="p-3 text-right">Sickos Pts</th>
                            <th class="p-3 text-right">Avg Total Pts</th>
                            <th class="p-3 text-right">Low-Score Gms</th>
                            <th class="p-3 text-right">1-Score</th>
                            <th class="p-3 text-right">OT</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${standingsRows.map((row, idx) => `<tr class="hover:bg-slate-50">
                            <td class="p-3 font-black text-slate-400">${idx + 1}</td>
                            <td class="p-3 font-black text-slate-900">
                                <div class="flex items-center gap-2">
                                    ${renderTeamLogo(row.team, 'w-6 h-6')}
                                    <span>${highlightEscape(row.team)}</span>
                                </div>
                            </td>
                            <td class="p-3 text-right font-mono font-black text-rose-600">${row.sickos_points}</td>
                            <td class="p-3 text-right font-mono font-bold text-slate-700">${row.avg_total_points}</td>
                            <td class="p-3 text-right font-mono text-slate-700">${row.low_scoring_games}</td>
                            <td class="p-3 text-right font-mono text-slate-700">${row.one_score_games}</td>
                            <td class="p-3 text-right font-mono text-slate-700">${row.ot_games}</td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>`
        : renderEmptyState('Season Standings Pending', 'Run scripts/build_sickos_slate.py to compile season-long Sickos standings.', 'bar-chart-2');

    container.innerHTML = `
        <div class="space-y-4">
            ${liveFeedHTML}
            <div class="flex items-center gap-1.5 bg-white border border-slate-200 p-1.5 rounded-xl self-start w-fit">
                <button type="button" onclick="setSickosSubView('slate')" class="min-h-[44px] px-3.5 py-2 rounded-lg font-bold text-xs transition-all duration-150 active:scale-[0.98] cursor-pointer ${sickosActiveSubView === 'slate' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">Weekly Sickos Slate</button>
                <button type="button" onclick="setSickosSubView('standings')" class="min-h-[44px] px-3.5 py-2 rounded-lg font-bold text-xs transition-all duration-150 active:scale-[0.98] cursor-pointer ${sickosActiveSubView === 'standings' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">Season Sickos Standings</button>
            </div>
            ${sickosActiveSubView === 'slate' ? slateHTML : standingsHTML}
        </div>
    `;
    renderIcons();
}
