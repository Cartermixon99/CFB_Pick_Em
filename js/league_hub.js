// ==========================================
// UNIFIED MULTI-LEAGUE HUB (CFB, NFL, CBB, CBASE, NBA, NHL)
// Renders League Switcher + Sub-Tabs & Full Pick'em Engine for Daily Leagues
// ==========================================

const LEAGUE_SUB_TABS = [
    { id: 'picks', label: 'Picks', icon: 'calendar' },
    { id: 'bonus', label: 'Bonus Bets', icon: 'coins' },
    { id: 'playoffs', label: 'Playoffs', icon: 'trophy' },
    { id: 'rankings', label: 'Top 25', icon: 'list-ordered', dynamicLabel: true },
    { id: 'leaderboard', label: 'Leaderboard', icon: 'award' },
    { id: 'highlights', label: 'Highlights', icon: 'sparkles' },
    { id: 'results', label: 'My Accuracy', icon: 'target' },
    { id: 'season', label: 'Preseason', icon: 'compass', dynamicLabel: true },
];

function dynJsStr(val) {
    return highlightEscape(String(val == null ? '' : val).replace(/\\/g, '\\\\').replace(/'/g, '&#39;').replace(/\r?\n/g, ' '));
}

const P4_CANONICAL_SET = new Set([
    // SEC
    'alabama', 'arkansas', 'auburn', 'florida', 'georgia', 'kentucky', 'lsu',
    'ole miss', 'mississippi', 'mississippi state', 'missouri', 'oklahoma',
    'south carolina', 'tennessee', 'texas', 'texas a&m', 'vanderbilt',
    // Big Ten
    'illinois', 'indiana', 'iowa', 'maryland', 'michigan', 'michigan state',
    'minnesota', 'nebraska', 'northwestern', 'ohio state', 'oregon',
    'penn state', 'purdue', 'rutgers', 'ucla', 'usc', 'washington', 'wisconsin',
    // Big 12
    'arizona', 'arizona state', 'baylor', 'byu', 'ucf', 'cincinnati',
    'colorado', 'houston', 'iowa state', 'kansas', 'kansas state',
    'oklahoma state', 'tcu', 'texas tech', 'utah', 'west virginia',
    // ACC
    'boston college', 'california', 'cal', 'clemson', 'duke', 'florida state',
    'georgia tech', 'louisville', 'miami', 'miami (fl)', 'north carolina',
    'nc state', 'north carolina state', 'notre dame', 'pitt', 'pittsburgh',
    'smu', 'stanford', 'syracuse', 'virginia', 'virginia tech', 'wake forest',
]);

const CBB_2026_RANKED_EXTRA = new Set([
    'uconn', 'connecticut',
    "st. john's", "st. john's (ny)",
    'utah state',
    'gonzaga',
    'creighton',
    'memphis',
    "saint mary's", "st. mary's",
]);

const CBASE_2026_FINAL_TOP25_EXTRA = new Set([
    'troy',
    'cal poly',
    "st. john's",
    'little rock', 'arkansas-little rock', 'ualr',
    'oregon state',
    'southern miss', 'southern mississippi',
]);

function isTeamPowerFour(teamObj) {
    if (!teamObj) return false;
    const candidates = [teamObj.shortName, teamObj.name]
        .filter(Boolean)
        .map(s => String(s).trim().toLowerCase());
    return candidates.some(c => P4_CANONICAL_SET.has(c));
}

function isTeamInLeagueExtraTop25(leagueId, teamObj, liveRankings = []) {
    if (!teamObj) return false;
    const candidates = [teamObj.shortName, teamObj.name]
        .filter(Boolean)
        .map(s => String(s).trim().toLowerCase());
    const extraSet = leagueId === 'CBB' ? CBB_2026_RANKED_EXTRA : (leagueId === 'CBASE' ? CBASE_2026_FINAL_TOP25_EXTRA : null);
    if (extraSet && candidates.some(c => extraSet.has(c))) return true;
    if (Array.isArray(liveRankings) && liveRankings.length) {
        return liveRankings.some(r => {
            const rn = String(r.shortName || r.team || '').trim().toLowerCase();
            const rFull = String(r.team || '').trim().toLowerCase();
            return candidates.some(c => c === rn || c === rFull);
        });
    }
    return false;
}

function isDynamicGameEligibleForPicks(leagueId, game) {
    if (!game) return false;
    if (leagueId !== 'CBB' && leagueId !== 'CBASE') return true;
    const homeRank = Number(game.home?.rank);
    const awayRank = Number(game.away?.rank);
    const isTop25 = (Number.isInteger(homeRank) && homeRank >= 1 && homeRank <= 25) ||
                    (Number.isInteger(awayRank) && awayRank >= 1 && awayRank <= 25);
    if (isTop25) return true;
    const st = (typeof ensureDynamicLeagueState === 'function') ? ensureDynamicLeagueState(leagueId) : null;
    const liveRanks = st?.rankings || [];
    return isTeamPowerFour(game.home) ||
           isTeamPowerFour(game.away) ||
           isTeamInLeagueExtraTop25(leagueId, game.home, liveRanks) ||
           isTeamInLeagueExtraTop25(leagueId, game.away, liveRanks);
}

function getDynamicPickableGames(leagueId, games) {
    const arr = Array.isArray(games) ? games : [];
    if (leagueId !== 'CBB' && leagueId !== 'CBASE') return arr;
    return arr.filter(g => isDynamicGameEligibleForPicks(leagueId, g));
}

function getOrderedPickemLeagues() {
    const base = getPickemLeagues();
    const prio = (typeof getUserLeaguePriority === 'function') ? getUserLeaguePriority() : ['CFB', 'NFL', 'CBB', 'NBA', 'NHL', 'CBASE'];
    return base.slice().sort((a, b) => {
        const ia = prio.indexOf(a.id);
        const ib = prio.indexOf(b.id);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
}

function getLeagueSubTabLabel(tabDef, leagueCfg) {
    if (tabDef.id === 'picks') return leagueCfg.hasLegacyEngine ? 'Weekly Picks' : 'Daily Picks';
    if (tabDef.id === 'rankings') return leagueCfg.rankingTitle || 'Top 25';
    if (tabDef.id === 'season') return leagueCfg.hasLegacyEngine ? 'Preseason' : 'Futures';
    return tabDef.label;
}

function syncLeagueHubHeader(leagueId) {
    const header = document.getElementById('league-hub-header');
    if (!header) return;
    const cfg = getLeagueConfig(leagueId);
    const orderedLeagues = getOrderedPickemLeagues();

    header.innerHTML = `
        <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-3.5 sm:p-4 space-y-3">
            <!-- League Switcher Strip -->
            <div class="flex items-center justify-between gap-3 flex-wrap">
                <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
                    ${orderedLeagues.map(l => {
                        const active = l.id === cfg.id;
                        return `
                            <button type="button" onclick="openLeagueHub('${l.id}', '${activeLeagueSubTab}')"
                                class="min-h-[40px] px-3 rounded-full text-xs font-black tracking-wide flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 transition-all ${active ? 'bg-white text-black shadow-sm' : 'bg-[#1a1a1f] text-slate-300 hover:text-white border border-white/[0.08]'}">
                                ${renderLeagueIcon(l.id, `w-3.5 h-3.5 ${active ? 'text-purple-600' : 'text-slate-400'}`)}
                                <span>${highlightEscape(l.shortName)}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
                <div class="hidden sm:flex items-center gap-2 text-xs">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${cfg.badgeClass}">${highlightEscape(cfg.name)}</span>
                    <span class="text-slate-500 font-semibold">${highlightEscape(cfg.seasonLabel)}</span>
                </div>
            </div>

            <!-- 8-Tab Sub-Navigation Bar -->
            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-white/[0.07]">
                ${LEAGUE_SUB_TABS.map(tab => {
                    const active = activeLeagueSubTab === tab.id;
                    const label = getLeagueSubTabLabel(tab, cfg);
                    return `
                        <button type="button" onclick="openLeagueHub('${cfg.id}', '${tab.id}')"
                            class="min-h-[40px] px-3 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 transition-all ${active ? 'bg-purple-600 text-white shadow-sm' : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white border border-white/[0.06]'}">
                            <i data-lucide="${tab.icon}" class="w-3.5 h-3.5"></i>
                            <span>${highlightEscape(label)}</span>
                        </button>
                    `;
                }).join('')}
            </div>
        </div>
    `;
    renderIcons();
}

function openLeagueHub(leagueId, subTab = 'picks') {
    const cfg = getLeagueConfig(leagueId);
    const validSub = LEAGUE_SUB_TABS.some(t => t.id === subTab) ? subTab : 'picks';
    activeLeagueSubTab = validSub;
    currentSport = cfg.id;

    const legacyWrap = document.getElementById('section-legacy-wrapper');
    const dynWrap = document.getElementById('section-dynamic-league');

    syncLeagueHubHeader(cfg.id);

    // Special case: NFL uses legacy engine for 7 tabs, and dynamic Top 16 Power Rankings for 'rankings'
    const useLegacy = cfg.hasLegacyEngine && !(cfg.id === 'NFL' && validSub === 'rankings');

    if (useLegacy) {
        if (dynWrap) dynWrap.classList.add('hidden');
        if (legacyWrap) legacyWrap.classList.remove('hidden');

        // Ensure legacy sport config is synced
        if (typeof setSport === 'function') setSport(cfg.id);

        const legacyMap = {
            picks: 'weekly',
            bonus: 'bonus',
            playoffs: 'playoffs',
            rankings: 'top25',
            leaderboard: 'leaderboard',
            highlights: 'highlights',
            results: 'results',
            season: 'preseason',
        };
        const legacyId = legacyMap[validSub] || 'weekly';
        ['preseason', 'weekly', 'bonus', 'playoffs', 'leaderboard', 'results', 'highlights', 'top25'].forEach(t => {
            const el = document.getElementById(`section-${t}`);
            if (el) el.classList.toggle('hidden', t !== legacyId);
        });

        if (legacyId === 'results' && typeof calculateAccuracy === 'function') calculateAccuracy();
        if (legacyId === 'leaderboard' && typeof renderLeaderboard === 'function') renderLeaderboard();
        if (legacyId === 'weekly' && typeof renderWeeklySchedule === 'function') renderWeeklySchedule();
        if (legacyId === 'bonus' && typeof renderBonusSchedule === 'function') renderBonusSchedule();
        if (legacyId === 'playoffs' && typeof renderLivePlayoffs === 'function') renderLivePlayoffs();
        if (legacyId === 'highlights' && typeof renderHighlights === 'function') renderHighlights();
        if (legacyId === 'preseason' && typeof switchPreseasonTab === 'function') switchPreseasonTab(activePreseasonSubTab);
        if (legacyId === 'top25' && cfg.id === 'CFB' && typeof renderTop25 === 'function') {
            top25ViewedWeek = getTop25CurrentWeek();
            top25DraftWeek = 0;
            const top25Select = document.getElementById('top25-week-select');
            if (top25Select) top25Select.value = top25ViewedWeek;
            renderTop25();
        }
        renderIcons();
        return;
    }

    // Dynamic Multi-League Engine (CBB, CBASE, NBA, NHL, plus NFL Power Rankings)
    if (legacyWrap) legacyWrap.classList.add('hidden');
    if (dynWrap) dynWrap.classList.remove('hidden');

    initDynamicLeagueSync(cfg.id);
    const st = ensureDynamicLeagueState(cfg.id);
    if (!st.activeDate) {
        st.activeDate = (typeof getHomeTodayStr === 'function') ? getHomeTodayStr() : new Date().toISOString().slice(0, 10);
    }
    if (!st.highlightsWeek) st.highlightsWeek = getIsoWeekKey(st.activeDate);
    if (!st.lbWeek) st.lbWeek = getIsoWeekKey(st.activeDate);

    renderDynamicLeagueContent(cfg.id);
}

function changeDynamicLeagueDate(leagueId, deltaOrValue) {
    const st = ensureDynamicLeagueState(leagueId);
    const today = (typeof getHomeTodayStr === 'function') ? getHomeTodayStr() : new Date().toISOString().slice(0, 10);
    if (deltaOrValue === 'refresh') {
        fetchLeagueSlateByDate(leagueId, st.activeDate || today, true).then(() => renderDynamicLeagueContent(leagueId));
        return;
    }
    if (deltaOrValue === 'today') {
        st.activeDate = today;
    } else if (typeof deltaOrValue === 'number') {
        st.activeDate = (typeof shiftDateString === 'function') ? shiftDateString(st.activeDate || today, deltaOrValue) : today;
    } else if (typeof deltaOrValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(deltaOrValue)) {
        st.activeDate = deltaOrValue;
    }
    fetchLeagueSlateByDate(leagueId, st.activeDate, false).then(() => renderDynamicLeagueContent(leagueId));
    renderDynamicLeagueContent(leagueId);
}

function renderDynamicLeagueContent(leagueId) {
    const root = document.getElementById('section-dynamic-league');
    if (!root) return;
    const sub = activeLeagueSubTab;
    if (sub === 'picks') return renderDynamicPicksView(leagueId, root);
    if (sub === 'bonus') return renderDynamicBonusView(leagueId, root);
    if (sub === 'playoffs') return renderDynamicPlayoffsView(leagueId, root);
    if (sub === 'rankings') return renderDynamicRankingsView(leagueId, root);
    if (sub === 'leaderboard') return renderDynamicLeaderboardView(leagueId, root);
    if (sub === 'highlights') return renderDynamicHighlightsView(leagueId, root);
    if (sub === 'results') return renderDynamicAccuracyView(leagueId, root);
    if (sub === 'season') return renderDynamicFuturesView(leagueId, root);
}

// ==========================================
// DYNAMIC BANKROLL & GRADING HELPERS
// ==========================================

function calculateDynamicAmericanProfit(wager, odds) {
    const n = Number(odds);
    if (!Number.isFinite(n) || n === 0) return wager * 0.9091;
    return n > 0 ? (wager * n) / 100 : (wager * 100) / Math.abs(n);
}

function gradeDynamicGamePick(pickRec, gameLookup) {
    if (!pickRec || !pickRec.pick) return 'pending';
    const g = gameLookup?.[pickRec.gameKey] || pickRec;
    if (!g) return 'pending';
    if (g.statusState !== 'post' && !g.isCompleted && !g.winner) return 'pending';
    if (pickRec.winner) return pickRec.winner === pickRec.pick ? 'win' : 'loss';
    if (g.winner) return g.winner === pickRec.pick ? 'win' : 'loss';
    return 'push';
}

function calculateDynamicBankroll(leagueId, bonusObj = null) {
    const st = ensureDynamicLeagueState(leagueId);
    const bets = bonusObj || st.bonusBets || {};
    const activeWeeks = new Set();
    Object.values(bets).forEach(w => {
        if (w?.weekKey) activeWeeks.add(w.weekKey);
    });
    const base = 10 + Math.max(0, activeWeeks.size - 1) * 5;
    let allocated = 0;
    let settledProfit = 0;

    Object.entries(bets).forEach(([gKey, wagers]) => {
        const g = st.gameLookup?.[gKey];
        ['moneyline', 'spread', 'total'].forEach(market => {
            const w = wagers?.[market];
            const amt = parseFloat(w?.amount);
            if (!w || !Number.isFinite(amt) || amt <= 0) return;
            if (!g || (g.statusState !== 'post' && !g.isCompleted && !g.winner)) {
                allocated += amt;
                return;
            }
            const hS = Number(g.homeScore);
            const aS = Number(g.awayScore);
            let res = null;
            if (market === 'moneyline') {
                res = g.winner ? (w.side === g.winner ? 'win' : 'loss') : 'push';
            } else if (Number.isFinite(hS) && Number.isFinite(aS)) {
                if (market === 'spread' && Number.isFinite(Number(w.line))) {
                    const line = Number(w.line);
                    const margin = w.side === g.home.shortName ? (hS + line - aS) : (aS + line - hS);
                    res = margin > 0 ? 'win' : (margin < 0 ? 'loss' : 'push');
                } else if (market === 'total' && Number.isFinite(Number(w.line))) {
                    const diff = (hS + aS) - Number(w.line);
                    res = diff === 0 ? 'push' : ((w.side === 'Over') === (diff > 0) ? 'win' : 'loss');
                }
            }
            if (!res) { allocated += amt; return; }
            if (res === 'win') {
                settledProfit += market === 'moneyline' ? calculateDynamicAmericanProfit(amt, w.odds) : amt * 0.9091;
            } else if (res === 'loss') {
                settledProfit -= amt;
            }
        });
    });

    const total = Math.max(0, base + settledProfit);
    return { total, allocated, available: Math.max(0, total - allocated), profit: settledProfit };
}

function makeDynamicPickSide(leagueId, gameKey, which) {
    const st = ensureDynamicLeagueState(leagueId);
    const g = st.gameLookup?.[gameKey];
    if (!g) return;
    const side = which === 'home' ? g.home.shortName : g.away.shortName;
    makeDynamicPick(leagueId, gameKey, side);
}

function setDynamicBonusWagerSide(leagueId, gameKey, market, which, amountVal, lineVal, oddsVal) {
    const st = ensureDynamicLeagueState(leagueId);
    const g = st.gameLookup?.[gameKey];
    if (!g) return;
    const side = (market === 'total') ? which : (which === 'home' ? g.home.shortName : g.away.shortName);
    setDynamicBonusWager(leagueId, gameKey, market, side, amountVal, lineVal, oddsVal);
}

function makeDynamicPick(leagueId, gameKey, side) {
    const st = ensureDynamicLeagueState(leagueId);
    const g = st.gameLookup?.[gameKey];
    if (!g) return;
    if (g.statusState === 'in' || g.statusState === 'post' || Date.now() > g.startMs) {
        if (typeof showSaveToast === 'function') showSaveToast('This game has already started and is locked.');
        return;
    }
    if (st.picks[gameKey]?.pick === side) {
        delete st.picks[gameKey];
    } else {
        const isHome = side === g.home.shortName;
        st.picks[gameKey] = {
            gameKey,
            pick: side,
            odds: isHome ? (g.mlHomeNum || -110) : (g.mlAwayNum || -110),
            home: g.home.shortName,
            away: g.away.shortName,
            date: g.dateStr || st.activeDate,
            weekKey: g.weekKey || getIsoWeekKey(st.activeDate),
            ts: new Date().toISOString(),
        };
    }
    saveDynamicLeagueLocal(leagueId);
    renderDynamicLeagueContent(leagueId);
}

function setDynamicBonusWager(leagueId, gameKey, market, side, amountVal, lineVal, oddsVal) {
    const st = ensureDynamicLeagueState(leagueId);
    const g = st.gameLookup?.[gameKey];
    if (!g || g.statusState === 'in' || g.statusState === 'post' || Date.now() > g.startMs) return;

    const amt = parseFloat(amountVal);
    if (!st.bonusBets[gameKey]) st.bonusBets[gameKey] = { weekKey: g.weekKey || getIsoWeekKey(st.activeDate) };
    const existing = parseFloat(st.bonusBets[gameKey]?.[market]?.amount) || 0;
    const bank = calculateDynamicBankroll(leagueId);

    if (!Number.isFinite(amt) || amt <= 0) {
        delete st.bonusBets[gameKey][market];
        if (!['moneyline', 'spread', 'total'].some(m => st.bonusBets[gameKey][m])) {
            delete st.bonusBets[gameKey];
        }
    } else {
        const capped = Math.min(amt, existing + bank.available);
        st.bonusBets[gameKey][market] = {
            side,
            amount: Number(capped.toFixed(2)),
            line: Number.isFinite(Number(lineVal)) ? Number(lineVal) : null,
            odds: Number.isFinite(Number(oddsVal)) ? Number(oddsVal) : -110,
            home: g.home.shortName,
            away: g.away.shortName,
            date: g.dateStr || st.activeDate,
        };
    }
    saveDynamicLeagueLocal(leagueId);
    renderDynamicLeagueContent(leagueId);
}

function shareDynamicPicks(leagueId) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const dateGames = st.gamesByDate[String(st.activeDate || '').replace(/-/g, '')] || [];
    const lines = [`${cfg.emoji} ${cfg.shortName} Daily Picks — ${st.activeDate}`, '━━━━━━━━━━'];
    let count = 0;
    dateGames.forEach(g => {
        const p = st.picks[g.gameKey];
        if (p?.pick) {
            count++;
            lines.push(`• ${g.away.shortName} @ ${g.home.shortName} → **${p.pick}**`);
        }
    });
    if (!count) lines.push('(No picks locked in for this date yet)');
    lines.push('━━━━━━━━━━', 'Shared via Carter\'s Sports');
    copyOrShareText(`${cfg.shortName} Picks`, lines.join('\n'));
}

// ==========================================
// 1. DAILY PICKS VIEW
// ==========================================

function renderDynamicPicksView(leagueId, root) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const cleanDate = String(st.activeDate || '').replace(/-/g, '');
    const games = st.gamesByDate[cleanDate];

    if (!games && !st.loading) {
        fetchLeagueSlateByDate(leagueId, st.activeDate, false).then(() => renderDynamicLeagueContent(leagueId));
    }
    const list = getDynamicPickableGames(leagueId, games);
    const isCollegeFiltered = (leagueId === 'CBB' || leagueId === 'CBASE');
    const pickedToday = list.filter(g => st.picks[g.gameKey]?.pick).length;
    const winsToday = list.filter(g => st.picks[g.gameKey]?.pick && gradeDynamicGamePick(st.picks[g.gameKey], st.gameLookup) === 'win').length;
    const lossesToday = list.filter(g => st.picks[g.gameKey]?.pick && gradeDynamicGamePick(st.picks[g.gameKey], st.gameLookup) === 'loss').length;

    root.innerHTML = `
        <div class="space-y-4">
            <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <div class="flex items-center gap-2 flex-wrap">
                            <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-purple-400">${highlightEscape(cfg.name)}</p>
                            ${isCollegeFiltered ? '<span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[9px] font-black uppercase tracking-wider text-amber-300">Power 4 &amp; Top 25</span>' : ''}
                        </div>
                        <h2 class="text-lg sm:text-xl font-black text-white tracking-tight">Daily Pick 'Em</h2>
                    </div>
                    <div class="flex items-center gap-2">
                        <button type="button" onclick="shareDynamicPicks('${leagueId}')" class="min-h-[40px] px-3 rounded-full rs-chip text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                            <i data-lucide="share-2" class="w-3.5 h-3.5 text-purple-400"></i> Share
                        </button>
                        <button type="button" onclick="syncDynamicLeagueToFirebase('${leagueId}', '${cfg.shortName} picks saved!')" class="min-h-[40px] px-4 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer">
                            Save Picks
                        </button>
                    </div>
                </div>
                ${renderRealDateStrip(st.activeDate, `(function(v){changeDynamicLeagueDate('${leagueId}',v)})`, {
                    loading: st.loading,
                    refreshFnName: `changeDynamicLeagueDate('${leagueId}','refresh')`
                })}
                <div class="grid grid-cols-3 gap-2">
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5 text-center">
                        <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Picked</p>
                        <p class="text-base sm:text-lg font-black text-purple-400 rs-score-num">${pickedToday} / ${list.length}</p>
                    </div>
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5 text-center">
                        <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Today Record</p>
                        <p class="text-base sm:text-lg font-black text-emerald-400 rs-score-num">${winsToday}-${lossesToday}</p>
                    </div>
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5 text-center">
                        <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Week</p>
                        <p class="text-sm sm:text-base font-black text-slate-200 truncate">${highlightEscape(getIsoWeekLabel(getIsoWeekKey(st.activeDate)))}</p>
                    </div>
                </div>
            </div>

            ${st.loading && !list.length ? `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    ${Array.from({ length: 4 }).map(() => `<div class="rs-card h-28 animate-pulse p-4"></div>`).join('')}
                </div>
            ` : list.length ? `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    ${list.map(g => {
                        const myPick = st.picks[g.gameKey]?.pick || '';
                        const locked = g.statusState === 'in' || g.statusState === 'post' || Date.now() > g.startMs;
                        const status = myPick ? gradeDynamicGamePick(st.picks[g.gameKey], st.gameLookup) : '';
                        const awaySel = myPick === g.away.shortName;
                        const homeSel = myPick === g.home.shortName;
                        const awayGlow = awaySel ? (status === 'win' ? 'border-emerald-400 bg-emerald-500/15' : status === 'loss' ? 'border-rose-400 bg-rose-500/15' : 'border-purple-500 bg-purple-500/20') : 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07]';
                        const homeGlow = homeSel ? (status === 'win' ? 'border-emerald-400 bg-emerald-500/15' : status === 'loss' ? 'border-rose-400 bg-rose-500/15' : 'border-purple-500 bg-purple-500/20') : 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07]';
                        const stLabel = formatPeriodLabel(cfg.sportType, g.period, g.clock, g.statusDetail, g.statusState);

                        return `
                            <div class="rs-card p-3.5 space-y-2.5 ${g.statusState === 'in' ? 'rs-card-live' : ''}">
                                <div class="flex items-center justify-between text-[10px] font-bold">
                                    <div class="flex items-center gap-1.5">
                                        ${g.statusState === 'in' ? '<span class="rs-live-dot"></span>' : ''}
                                        <span class="${g.statusState === 'in' ? 'text-emerald-400' : 'text-slate-400'} uppercase tracking-wider">${highlightEscape(stLabel)}</span>
                                        ${locked ? '<i data-lucide="lock" class="w-3 h-3 text-slate-500"></i>' : ''}
                                    </div>
                                    <div class="flex items-center gap-1.5">
                                        ${g.channels?.[0] ? `<span class="px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-300 text-[9px]">${highlightEscape(g.channels[0])}</span>` : ''}
                                        <button type="button" onclick="openMultiSportGameModal('${leagueId}', '${g.eventId}', '${dynJsStr(g.away.shortName + ' vs ' + g.home.shortName)}')" class="text-purple-400 hover:text-purple-300 font-bold cursor-pointer">Box</button>
                                    </div>
                                </div>
                                <div class="grid grid-cols-2 gap-2">
                                    <button type="button" ${locked ? 'disabled' : ''} onclick="makeDynamicPickSide('${leagueId}', '${g.gameKey}', 'away')"
                                        class="min-h-[54px] p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${locked ? 'cursor-default opacity-90' : 'cursor-pointer active:scale-[0.98]'} ${awayGlow}">
                                        <div class="flex items-center gap-2 min-w-0">
                                            <span class="rs-logo-box">${g.away.logo ? `<img src="${highlightEscape(g.away.logo)}" alt="">` : ''}</span>
                                            <div class="min-w-0">
                                                <div class="text-xs font-extrabold text-white truncate">${g.away.rank ? `<span class="text-amber-400 mr-0.5">${g.away.rank}</span>` : ''}${highlightEscape(g.away.shortName)}</div>
                                                <div class="text-[10px] font-mono text-slate-400">${highlightEscape(g.mlAway || g.away.record || 'Away')}</div>
                                            </div>
                                        </div>
                                        <span class="rs-score-num text-sm font-black text-white shrink-0">${g.statusState !== 'pre' ? highlightEscape(g.away.score) : ''}</span>
                                    </button>
                                    <button type="button" ${locked ? 'disabled' : ''} onclick="makeDynamicPickSide('${leagueId}', '${g.gameKey}', 'home')"
                                        class="min-h-[54px] p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${locked ? 'cursor-default opacity-90' : 'cursor-pointer active:scale-[0.98]'} ${homeGlow}">
                                        <div class="flex items-center gap-2 min-w-0">
                                            <span class="rs-logo-box">${g.home.logo ? `<img src="${highlightEscape(g.home.logo)}" alt="">` : ''}</span>
                                            <div class="min-w-0">
                                                <div class="text-xs font-extrabold text-white truncate">${g.home.rank ? `<span class="text-amber-400 mr-0.5">${g.home.rank}</span>` : ''}${highlightEscape(g.home.shortName)}</div>
                                                <div class="text-[10px] font-mono text-slate-400">${highlightEscape(g.mlHome || g.home.record || 'Home')}</div>
                                            </div>
                                        </div>
                                        <span class="rs-score-num text-sm font-black text-white shrink-0">${g.statusState !== 'pre' ? highlightEscape(g.home.score) : ''}</span>
                                    </button>
                                </div>
                                ${g.oddsDetails || g.overUnder ? `<div class="text-[10px] font-mono text-slate-500 flex items-center justify-between"><span>${highlightEscape(g.oddsDetails || '')}</span><span>${g.overUnder ? `O/U ${g.overUnder}` : ''}</span></div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            ` : renderRealEmptyState(`No ${cfg.shortName} Games Scheduled`, `No matchups posted for ${st.activeDate}. Try another date or check Playoffs/Futures.`, 'calendar')}
        </div>
    `;
    renderIcons();
}

// ==========================================
// 2. BONUS BETS (BANKROLL) VIEW
// ==========================================

function renderDynamicBonusView(leagueId, root) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const cleanDate = String(st.activeDate || '').replace(/-/g, '');
    if (!st.gamesByDate[cleanDate] && !st.loading) {
        fetchLeagueSlateByDate(leagueId, st.activeDate, false).then(() => renderDynamicLeagueContent(leagueId));
    }
    const games = getDynamicPickableGames(leagueId, st.gamesByDate[cleanDate]);
    const isCollegeFiltered = (leagueId === 'CBB' || leagueId === 'CBASE');
    const bank = calculateDynamicBankroll(leagueId);

    root.innerHTML = `
        <div class="space-y-4">
            <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <div class="flex items-center gap-2 flex-wrap">
                            <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-400">${highlightEscape(cfg.name)} Sportsbook</p>
                            ${isCollegeFiltered ? '<span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[9px] font-black uppercase tracking-wider text-amber-300">Power 4 &amp; Top 25</span>' : ''}
                        </div>
                        <h2 class="text-lg sm:text-xl font-black text-white">Bonus Bets &amp; Bankroll</h2>
                    </div>
                    <button type="button" onclick="syncDynamicLeagueToFirebase('${leagueId}', '${cfg.shortName} bonus bets saved!')" class="min-h-[40px] px-4 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer">
                        Save Bonus Bets
                    </button>
                </div>
                ${renderRealDateStrip(st.activeDate, `(function(v){changeDynamicLeagueDate('${leagueId}',v)})`, {
                    loading: st.loading,
                    refreshFnName: `changeDynamicLeagueDate('${leagueId}','refresh')`
                })}
                <div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5"><p class="text-[10px] text-slate-500 font-bold uppercase">Bankroll</p><p class="text-base font-black text-white rs-score-num">${bank.total.toFixed(2)}u</p></div>
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5"><p class="text-[10px] text-slate-500 font-bold uppercase">Available</p><p class="text-base font-black text-emerald-400 rs-score-num">${bank.available.toFixed(2)}u</p></div>
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5"><p class="text-[10px] text-slate-500 font-bold uppercase">At Risk</p><p class="text-base font-black text-amber-400 rs-score-num">${bank.allocated.toFixed(2)}u</p></div>
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5"><p class="text-[10px] text-slate-500 font-bold uppercase">Settled P/L</p><p class="text-base font-black ${bank.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'} rs-score-num">${bank.profit >= 0 ? '+' : ''}${bank.profit.toFixed(2)}u</p></div>
                </div>
            </div>

            ${games.length ? `
                <div class="space-y-3">
                    ${games.map(g => {
                        const locked = g.statusState === 'in' || g.statusState === 'post' || Date.now() > g.startMs;
                        const w = st.bonusBets[g.gameKey] || {};
                        const mlSide = w.moneyline?.side || '';
                        const spSide = w.spread?.side || '';
                        const totSide = w.total?.side || '';
                        return `
                            <div class="rs-card p-3.5 space-y-3">
                                <div class="flex items-center justify-between text-xs font-bold">
                                    <span class="text-white">${highlightEscape(g.away.shortName)} @ ${highlightEscape(g.home.shortName)}</span>
                                    <span class="text-[10px] text-slate-400">${highlightEscape(formatPeriodLabel(cfg.sportType, g.period, g.clock, g.statusDetail, g.statusState))}</span>
                                </div>
                                <div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                                    <div class="bg-black/35 border border-white/[0.06] rounded-xl p-2.5 space-y-2">
                                        <p class="text-[10px] font-black uppercase text-slate-500">Moneyline</p>
                                        <div class="flex gap-1.5">
                                            <button type="button" ${locked ? 'disabled' : ''} onclick="setDynamicBonusWagerSide('${leagueId}','${g.gameKey}','moneyline','away', ${mlSide === g.away.shortName ? 0 : 1}, null, ${g.mlAwayNum || -110})" class="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${mlSide === g.away.shortName ? 'bg-purple-600 text-white border-purple-500' : 'bg-white/[0.04] text-slate-300 border-white/[0.08]'}">${highlightEscape(g.away.abbr || g.away.shortName)} ${highlightEscape(g.mlAway || '')}</button>
                                            <button type="button" ${locked ? 'disabled' : ''} onclick="setDynamicBonusWagerSide('${leagueId}','${g.gameKey}','moneyline','home', ${mlSide === g.home.shortName ? 0 : 1}, null, ${g.mlHomeNum || -110})" class="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${mlSide === g.home.shortName ? 'bg-purple-600 text-white border-purple-500' : 'bg-white/[0.04] text-slate-300 border-white/[0.08]'}">${highlightEscape(g.home.abbr || g.home.shortName)} ${highlightEscape(g.mlHome || '')}</button>
                                        </div>
                                        ${mlSide ? `<input type="number" min="0.5" step="0.5" value="${w.moneyline.amount}" ${locked ? 'disabled' : ''} onchange="setDynamicBonusWagerSide('${leagueId}','${g.gameKey}','moneyline','${mlSide === g.home.shortName ? 'home' : 'away'}', this.value, null, ${w.moneyline.odds})" class="w-full px-2 py-1 rounded bg-black border border-white/[0.12] text-white text-xs font-mono" placeholder="Units">` : ''}
                                    </div>
                                    <div class="bg-black/35 border border-white/[0.06] rounded-xl p-2.5 space-y-2">
                                        <p class="text-[10px] font-black uppercase text-slate-500">Spread ${g.spreadHome !== null ? `(${g.home.abbr} ${g.spreadHome > 0 ? '+' : ''}${g.spreadHome})` : ''}</p>
                                        <div class="flex gap-1.5">
                                            <button type="button" ${locked || g.spreadAway === null ? 'disabled' : ''} onclick="setDynamicBonusWagerSide('${leagueId}','${g.gameKey}','spread','away', ${spSide === g.away.shortName ? 0 : 1}, ${g.spreadAway}, -110)" class="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer disabled:opacity-40 ${spSide === g.away.shortName ? 'bg-purple-600 text-white border-purple-500' : 'bg-white/[0.04] text-slate-300 border-white/[0.08]'}">${highlightEscape(g.away.abbr)} ${g.spreadAway !== null ? (g.spreadAway > 0 ? '+' : '') + g.spreadAway : 'N/A'}</button>
                                            <button type="button" ${locked || g.spreadHome === null ? 'disabled' : ''} onclick="setDynamicBonusWagerSide('${leagueId}','${g.gameKey}','spread','home', ${spSide === g.home.shortName ? 0 : 1}, ${g.spreadHome}, -110)" class="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer disabled:opacity-40 ${spSide === g.home.shortName ? 'bg-purple-600 text-white border-purple-500' : 'bg-white/[0.04] text-slate-300 border-white/[0.08]'}">${highlightEscape(g.home.abbr)} ${g.spreadHome !== null ? (g.spreadHome > 0 ? '+' : '') + g.spreadHome : 'N/A'}</button>
                                        </div>
                                        ${spSide ? `<input type="number" min="0.5" step="0.5" value="${w.spread.amount}" ${locked ? 'disabled' : ''} onchange="setDynamicBonusWagerSide('${leagueId}','${g.gameKey}','spread','${spSide === g.home.shortName ? 'home' : 'away'}', this.value, ${w.spread.line}, -110)" class="w-full px-2 py-1 rounded bg-black border border-white/[0.12] text-white text-xs font-mono" placeholder="Units">` : ''}
                                    </div>
                                    <div class="bg-black/35 border border-white/[0.06] rounded-xl p-2.5 space-y-2">
                                        <p class="text-[10px] font-black uppercase text-slate-500">Total ${g.overUnder ? `(${g.overUnder})` : ''}</p>
                                        <div class="flex gap-1.5">
                                            <button type="button" ${locked || !g.overUnder ? 'disabled' : ''} onclick="setDynamicBonusWager('${leagueId}','${g.gameKey}','total','Over', ${totSide === 'Over' ? 0 : 1}, ${g.overUnder}, -110)" class="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer disabled:opacity-40 ${totSide === 'Over' ? 'bg-purple-600 text-white border-purple-500' : 'bg-white/[0.04] text-slate-300 border-white/[0.08]'}">Over ${g.overUnder || ''}</button>
                                            <button type="button" ${locked || !g.overUnder ? 'disabled' : ''} onclick="setDynamicBonusWager('${leagueId}','${g.gameKey}','total','Under', ${totSide === 'Under' ? 0 : 1}, ${g.overUnder}, -110)" class="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer disabled:opacity-40 ${totSide === 'Under' ? 'bg-purple-600 text-white border-purple-500' : 'bg-white/[0.04] text-slate-300 border-white/[0.08]'}">Under ${g.overUnder || ''}</button>
                                        </div>
                                        ${totSide ? `<input type="number" min="0.5" step="0.5" value="${w.total.amount}" ${locked ? 'disabled' : ''} onchange="setDynamicBonusWager('${leagueId}','${g.gameKey}','total','${totSide}', this.value, ${w.total.line}, -110)" class="w-full px-2 py-1 rounded bg-black border border-white/[0.12] text-white text-xs font-mono" placeholder="Units">` : ''}
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            ` : renderRealEmptyState(`No ${cfg.shortName} Odds Today`, 'Pick another date with posted games to build your bonus bet slip.', 'coins')}
        </div>
    `;
    renderIcons();
}

// ==========================================
// 3. PLAYOFFS VIEW (LIVE POSTSEASON + INTERACTIVE PICKS)
// ==========================================

function makeDynamicPlayoffPick(leagueId, uid, side) {
    const st = ensureDynamicLeagueState(leagueId);
    const g = (st.postseasonGames || []).find(x => x.uid === uid);
    if (!g) return;
    if (g.statusState === 'in' || g.statusState === 'post' || Date.now() > g.startMs) {
        if (typeof showSaveToast === 'function') showSaveToast('This playoff matchup is already locked.');
        return;
    }
    const teamName = side === 'home' ? g.home.shortName : g.away.shortName;
    if (st.playoffPicks[uid] === teamName) {
        delete st.playoffPicks[uid];
    } else {
        st.playoffPicks[uid] = teamName;
    }
    syncDynamicLeagueToFirebase(leagueId, 'Playoff pick saved!');
    renderDynamicPlayoffsView(leagueId, document.getElementById('section-dynamic-league'));
}

function renderDynamicPlayoffsView(leagueId, root) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    if (!st.postseasonGames.length && !st.loading) {
        fetchLeaguePostseasonGames(leagueId).then(() => {
            if (currentSport === leagueId && activeLeagueSubTab === 'playoffs') renderDynamicPlayoffsView(leagueId, root);
        });
    }

    const favNames = (typeof getFavoriteTeamNamesList === 'function') ? getFavoriteTeamNamesList() : [];
    const games = st.postseasonGames || [];
    const pickedCount = games.filter(g => st.playoffPicks?.[g.uid]).length;

    root.innerHTML = `
        <div class="space-y-4">
            <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-purple-400">${highlightEscape(cfg.name)}</p>
                    <h2 class="text-lg sm:text-xl font-black text-white">${highlightEscape(cfg.playoffLabel)}</h2>
                    <p class="text-xs text-slate-400 mt-0.5">Live postseason matchups, interactive bracket picks &amp; championship tracker</p>
                </div>
                <div class="flex items-center gap-2 self-start">
                    <span class="px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.08] text-xs font-bold text-slate-200">${pickedCount}/${games.length} Picked</span>
                    <button type="button" onclick="openLeagueHub('${leagueId}', 'season')" class="min-h-[36px] px-3 rounded-full bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/35 text-xs font-bold text-purple-300 cursor-pointer">
                        Futures Board →
                    </button>
                </div>
            </div>

            ${games.length ? `
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    ${games.map(g => {
                        const myPick = st.playoffPicks?.[g.uid] || '';
                        const locked = g.statusState === 'in' || g.statusState === 'post' || Date.now() > g.startMs;
                        const badgeHtml = myPick
                            ? `<span class="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold text-[9px] shrink-0">Pick: ${highlightEscape(myPick)}</span>`
                            : '';
                        return `
                            <div class="space-y-1.5">
                                ${renderRealScoreCard(g, {
                                    isFavorite: (typeof getHomeFavMeta === 'function') ? getHomeFavMeta(g).isFav : false,
                                    favTeams: favNames,
                                    showLeaguePill: false,
                                    pickBadgeHtml: badgeHtml,
                                })}
                                ${!locked ? `
                                    <div class="grid grid-cols-2 gap-1.5">
                                        <button type="button" onclick="makeDynamicPlayoffPick('${leagueId}', '${g.uid}', 'away')" class="py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer truncate ${myPick === g.away.shortName ? 'bg-purple-600 text-white border-purple-500' : 'bg-[#121215] text-slate-300 border-white/[0.08] hover:bg-white/[0.06]'}">Pick ${highlightEscape(g.away.shortName)}</button>
                                        <button type="button" onclick="makeDynamicPlayoffPick('${leagueId}', '${g.uid}', 'home')" class="py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer truncate ${myPick === g.home.shortName ? 'bg-purple-600 text-white border-purple-500' : 'bg-[#121215] text-slate-300 border-white/[0.08] hover:bg-white/[0.06]'}">Pick ${highlightEscape(g.home.shortName)}</button>
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            ` : renderRealEmptyState(
                `${cfg.playoffLabel} Not Active Yet`,
                `Once ESPN posts ${cfg.shortName} postseason matchups (tournament brackets, play-in, or playoff series), they will appear here live with interactive picks. In the meantime, lock in your champion on the Futures Board!`,
                'trophy',
                `<button type="button" onclick="openLeagueHub('${leagueId}', 'season')" class="min-h-[40px] px-4 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer">Open ${highlightEscape(cfg.shortName)} Futures Board</button>`
            )}
        </div>
    `;
    renderIcons();
}

// ==========================================
// 4. TOP 25 / POWER RANKINGS BALLOT VIEW
// ==========================================

function ensureDynamicRankingsDirectory(leagueId) {
    if (typeof ensureLeagueTeamsDirectory === 'function') {
        ensureLeagueTeamsDirectory(leagueId);
    }
    return (typeof watchGuideTeamsDirectory !== 'undefined' && Array.isArray(watchGuideTeamsDirectory[leagueId]))
        ? watchGuideTeamsDirectory[leagueId]
        : [];
}

function addTeamToDynamicBallot(leagueId, teamName) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    if (!st.rankingsDraft.includes(teamName) && st.rankingsDraft.length < cfg.rankingSize) {
        st.rankingsDraft.push(teamName);
        renderDynamicRankingsView(leagueId);
    }
}

function removeTeamFromDynamicBallot(leagueId, idx) {
    const st = ensureDynamicLeagueState(leagueId);
    st.rankingsDraft.splice(idx, 1);
    renderDynamicRankingsView(leagueId);
}

function moveDynamicBallotTeam(leagueId, idx, delta) {
    const st = ensureDynamicLeagueState(leagueId);
    const next = idx + delta;
    if (next < 0 || next >= st.rankingsDraft.length) return;
    const item = st.rankingsDraft.splice(idx, 1)[0];
    st.rankingsDraft.splice(next, 0, item);
    renderDynamicRankingsView(leagueId);
}

function saveDynamicBallot(leagueId) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const wk = getIsoWeekKey(st.activeDate || new Date().toISOString().slice(0, 10));
    const user = currentUser || 'guest';
    if (!st.rankingsSubmissions[wk]) st.rankingsSubmissions[wk] = {};
    st.rankingsSubmissions[wk][user] = {
        username: user,
        teams: st.rankingsDraft.slice(0, cfg.rankingSize),
        timestamp: new Date().toISOString(),
    };
    try { localStorage.setItem(getDynamicStorageKey(leagueId, `ballot_${wk}`), JSON.stringify(st.rankingsDraft)); } catch (e) {}

    if (currentUser && typeof db !== 'undefined') {
        db.ref(`${cfg.firebaseTop25Path}/${wk}/${currentUser}`).set(st.rankingsSubmissions[wk][user])
            .then(() => showSaveToast && showSaveToast(`${cfg.shortName} ${cfg.rankingTitle} saved!`))
            .catch(() => {});
    } else if (typeof showSaveToast === 'function') {
        showSaveToast(`${cfg.shortName} ${cfg.rankingTitle} saved locally!`);
    }
    renderDynamicRankingsView(leagueId);
}

function renderDynamicRankingsSearch(leagueId, query) {
    const host = document.getElementById('dyn-rank-search-results');
    if (!host) return;
    const q = String(query || '').trim().toLowerCase();
    const dir = ensureDynamicRankingsDirectory(leagueId);
    const matches = dir.filter(t => !q || String(t.name || '').toLowerCase().includes(q) || String(t.shortName || '').toLowerCase().includes(q) || String(t.abbr || '').toLowerCase().includes(q)).slice(0, 12);
    if (!q || !matches.length) {
        host.classList.add('hidden');
        host.innerHTML = '';
        return;
    }
    host.classList.remove('hidden');
    host.innerHTML = matches.map(t => `
        <button type="button" data-team="${highlightEscape(t.name)}" onclick="addTeamToDynamicBallot('${leagueId}', this.dataset.team); document.getElementById('dyn-rank-search').value=''; document.getElementById('dyn-rank-search-results').classList.add('hidden');"
            class="w-full px-3 py-2 text-left text-xs font-bold text-slate-200 hover:bg-white/[0.08] flex items-center gap-2 cursor-pointer border-b border-white/[0.05] last:border-b-0">
            ${t.logo ? `<img src="${highlightEscape(t.logo)}" alt="" class="w-4 h-4 object-contain">` : ''}
            <span class="truncate">${highlightEscape(t.name)}</span>
        </button>
    `).join('');
}

function renderDynamicRankingsView(leagueId, rootEl = null) {
    const root = rootEl || document.getElementById('section-dynamic-league');
    if (!root) return;
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const wk = getIsoWeekKey(st.activeDate || new Date().toISOString().slice(0, 10));

    if (st.rankingsDraftWeek !== wk) {
        st.rankingsDraftWeek = wk;
        const existing = st.rankingsSubmissions[wk]?.[currentUser || 'guest']?.teams;
        if (Array.isArray(existing) && existing.length) {
            st.rankingsDraft = existing.slice(0, cfg.rankingSize);
        } else {
            try {
                const local = JSON.parse(localStorage.getItem(getDynamicStorageKey(leagueId, `ballot_${wk}`)) || '[]');
                st.rankingsDraft = Array.isArray(local) ? local : [];
            } catch (e) { st.rankingsDraft = []; }
        }
    }

    ensureDynamicRankingsDirectory(leagueId);
    if (cfg.isCollege && !st.rankings.length) {
        fetchLeagueRankings(leagueId).then(() => {
            if (currentSport === leagueId && activeLeagueSubTab === 'rankings') renderDynamicRankingsView(leagueId);
        });
    }

    const weekSubs = Object.values(st.rankingsSubmissions[wk] || {});
    const consensusMap = {};
    weekSubs.forEach(sub => {
        (sub.teams || []).forEach((team, idx) => {
            const pts = cfg.rankingSize - idx;
            consensusMap[team] = (consensusMap[team] || 0) + pts;
        });
    });
    const consensus = Object.entries(consensusMap).sort((a, b) => b[1] - a[1]).slice(0, cfg.rankingSize);

    root.innerHTML = `
        <div class="space-y-4">
            <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-purple-400">${highlightEscape(cfg.name)} • ${highlightEscape(getIsoWeekLabel(wk))}</p>
                    <h2 class="text-lg sm:text-xl font-black text-white">${highlightEscape(cfg.rankingTitle)} Ballot (Top ${cfg.rankingSize})</h2>
                </div>
                <button type="button" onclick="saveDynamicBallot('${leagueId}')" class="min-h-[40px] px-4 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer">
                    Submit Ballot (${st.rankingsDraft.length}/${cfg.rankingSize})
                </button>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <!-- Editor -->
                <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-4 space-y-3">
                    <h3 class="text-sm font-black text-white">Your Ballot</h3>
                    <div class="relative">
                        <input id="dyn-rank-search" type="search" autocomplete="off" placeholder="Search ${highlightEscape(cfg.shortName)} teams to add..."
                            oninput="renderDynamicRankingsSearch('${leagueId}', this.value)"
                            class="w-full px-3 py-2.5 rounded-xl bg-black border border-white/[0.12] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500">
                        <div id="dyn-rank-search-results" class="hidden absolute left-0 right-0 top-full mt-1 bg-[#18181d] border border-white/[0.12] rounded-xl shadow-2xl z-30 max-h-56 overflow-y-auto"></div>
                    </div>
                    <div class="space-y-1.5 max-h-[420px] overflow-y-auto no-scrollbar">
                        ${st.rankingsDraft.length ? st.rankingsDraft.map((team, idx) => `
                            <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                                <div class="flex items-center gap-2 min-w-0">
                                    <span class="w-6 text-center text-xs font-black text-purple-400 rs-score-num">#${idx + 1}</span>
                                    <span class="text-xs font-bold text-white truncate">${highlightEscape(team)}</span>
                                </div>
                                <div class="flex items-center gap-1 shrink-0">
                                    <button type="button" onclick="moveDynamicBallotTeam('${leagueId}', ${idx}, -1)" class="w-7 h-7 rounded bg-white/[0.06] text-slate-300 hover:text-white cursor-pointer flex items-center justify-center"><i data-lucide="chevron-up" class="w-3.5 h-3.5"></i></button>
                                    <button type="button" onclick="moveDynamicBallotTeam('${leagueId}', ${idx}, 1)" class="w-7 h-7 rounded bg-white/[0.06] text-slate-300 hover:text-white cursor-pointer flex items-center justify-center"><i data-lucide="chevron-down" class="w-3.5 h-3.5"></i></button>
                                    <button type="button" onclick="removeTeamFromDynamicBallot('${leagueId}', ${idx})" class="w-7 h-7 rounded bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 cursor-pointer flex items-center justify-center"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
                                </div>
                            </div>
                        `).join('') : `<p class="text-xs text-slate-500 py-6 text-center">Search above to build your ${cfg.shortName} Top ${cfg.rankingSize}.</p>`}
                    </div>
                </div>

                <!-- Community / Official Poll -->
                <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-4 space-y-3">
                    <h3 class="text-sm font-black text-white">${consensus.length ? `Community Consensus (${weekSubs.length} Ballot${weekSubs.length === 1 ? '' : 's'})` : `Official ${cfg.shortName} Rankings`}</h3>
                    <div class="space-y-1.5 max-h-[460px] overflow-y-auto no-scrollbar">
                        ${consensus.length ? consensus.map(([team, pts], idx) => `
                            <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                                <div class="flex items-center gap-2 min-w-0">
                                    <span class="w-6 text-center text-xs font-black text-amber-400 rs-score-num">#${idx + 1}</span>
                                    <span class="text-xs font-bold text-white truncate">${highlightEscape(team)}</span>
                                </div>
                                <span class="text-[11px] font-mono text-slate-400">${pts} pts</span>
                            </div>
                        `).join('') : st.rankings.length ? st.rankings.slice(0, cfg.rankingSize).map(r => `
                            <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                                <div class="flex items-center gap-2 min-w-0">
                                    <span class="w-6 text-center text-xs font-black text-amber-400 rs-score-num">#${r.rank}</span>
                                    ${r.logo ? `<img src="${highlightEscape(r.logo)}" alt="" class="w-4 h-4 object-contain">` : ''}
                                    <span class="text-xs font-bold text-white truncate">${highlightEscape(r.team)}</span>
                                </div>
                                <span class="text-[10px] font-semibold text-slate-400">${highlightEscape(r.record)}</span>
                            </div>
                        `).join('') : `<p class="text-xs text-slate-500 py-6 text-center">No ballots submitted yet this week. Be the first!</p>`}
                    </div>
                </div>
            </div>
        </div>
    `;
    renderIcons();
}

// ==========================================
// 5. LEADERBOARD VIEW
// ==========================================

function setDynamicLbMode(leagueId, mode) {
    const st = ensureDynamicLeagueState(leagueId);
    st.lbMode = mode;
    renderDynamicLeagueContent(leagueId);
}

function renderDynamicLeaderboardView(leagueId, root) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const players = st.leaderboardData.length ? st.leaderboardData : (currentUser ? [{ username: currentUser, picks: st.picks, bonusBets: st.bonusBets }] : []);

    const rows = players.map(p => {
        if (st.lbMode === 'bonus') {
            const b = calculateDynamicBankroll(leagueId, p.bonusBets || {});
            return { username: p.username || 'Player', primary: `${b.total.toFixed(2)}u`, sub: `P/L ${b.profit >= 0 ? '+' : ''}${b.profit.toFixed(2)}u`, sortVal: b.total };
        }
        const entries = Object.values(p.picks || {}).filter(x => st.lbMode === 'season' || x.weekKey === st.lbWeek);
        let wins = 0, losses = 0;
        entries.forEach(pk => {
            const r = gradeDynamicGamePick(pk, st.gameLookup);
            if (r === 'win') wins++;
            if (r === 'loss') losses++;
        });
        const graded = wins + losses;
        const pct = graded ? Math.round((wins / graded) * 100) : 0;
        return { username: p.username || 'Player', primary: `${wins}-${losses}`, sub: graded ? `${pct}% • ${entries.length} picks` : `${entries.length} pending`, sortVal: wins * 100 + pct };
    }).sort((a, b) => b.sortVal - a.sortVal);

    root.innerHTML = `
        <div class="space-y-4">
            <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-4 sm:p-5 text-center space-y-3">
                <h2 class="text-lg sm:text-xl font-black text-white">${highlightEscape(cfg.shortName)} Leaderboard</h2>
                <div class="inline-flex bg-black p-1 rounded-full border border-white/[0.08]">
                    ${['daily', 'season', 'bonus'].map(m => `
                        <button type="button" onclick="setDynamicLbMode('${leagueId}', '${m}')" class="px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${st.lbMode === m ? 'bg-white text-black' : 'text-slate-400 hover:text-white'}">${m === 'daily' ? 'This Week' : m === 'season' ? 'Season' : 'Bonus Bets'}</button>
                    `).join('')}
                </div>
            </div>
            <div class="bg-[#121215] border border-white/[0.08] rounded-2xl overflow-hidden">
                ${rows.length ? rows.map((r, i) => `
                    <div class="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] last:border-b-0 ${r.username === currentUser ? 'bg-purple-500/10' : ''}">
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="w-6 text-center text-xs font-black ${i === 0 ? 'text-amber-400' : 'text-slate-500'} rs-score-num">#${i + 1}</span>
                            <div class="min-w-0">
                                <div class="text-sm font-extrabold text-white truncate">${highlightEscape(r.username)}</div>
                                <div class="text-[11px] text-slate-400">${highlightEscape(r.sub)}</div>
                            </div>
                        </div>
                        <span class="text-sm font-black text-emerald-400 rs-score-num shrink-0">${highlightEscape(r.primary)}</span>
                    </div>
                `).join('') : `<div class="p-6 text-center text-xs text-slate-500">No ${cfg.shortName} picks recorded yet. Make picks today to claim #1!</div>`}
            </div>
        </div>
    `;
    renderIcons();
}

// ==========================================
// 6. HIGHLIGHTS VIEW
// ==========================================

function renderDynamicHighlightsView(leagueId, root) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const players = st.leaderboardData.length ? st.leaderboardData : (currentUser ? [{ username: currentUser, picks: st.picks }] : []);
    const allPicks = [];
    players.forEach(p => {
        Object.values(p.picks || {}).forEach(pk => {
            allPicks.push({ ...pk, username: p.username || 'Player', result: gradeDynamicGamePick(pk, st.gameLookup) });
        });
    });
    const wins = allPicks.filter(x => x.result === 'win').slice(0, 6);
    const losses = allPicks.filter(x => x.result === 'loss').slice(0, 6);

    root.innerHTML = `
        <div class="space-y-4">
            <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-4 sm:p-5">
                <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-purple-400">${highlightEscape(cfg.name)}</p>
                <h2 class="text-lg sm:text-xl font-black text-white">Highlights &amp; Record Book</h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="bg-[#121215] border border-emerald-500/25 rounded-2xl p-4 space-y-2.5">
                    <h3 class="text-sm font-black text-emerald-400 flex items-center gap-1.5"><i data-lucide="trending-up" class="w-4 h-4"></i> Ball Knowers</h3>
                    ${wins.length ? wins.map(x => `<div class="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] text-xs"><span class="font-black text-white">${highlightEscape(x.username)}</span> hit <span class="text-emerald-400 font-bold">${highlightEscape(x.pick)}</span> <span class="text-slate-500">(${highlightEscape(x.away)} @ ${highlightEscape(x.home)})</span></div>`).join('') : `<p class="text-xs text-slate-500">No settled winning calls yet.</p>`}
                </div>
                <div class="bg-[#121215] border border-rose-500/25 rounded-2xl p-4 space-y-2.5">
                    <h3 class="text-sm font-black text-rose-400 flex items-center gap-1.5"><i data-lucide="trending-down" class="w-4 h-4"></i> Busts</h3>
                    ${losses.length ? losses.map(x => `<div class="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] text-xs"><span class="font-black text-white">${highlightEscape(x.username)}</span> missed <span class="text-rose-400 font-bold">${highlightEscape(x.pick)}</span> <span class="text-slate-500">(${highlightEscape(x.away)} @ ${highlightEscape(x.home)})</span></div>`).join('') : `<p class="text-xs text-slate-500">No settled misses yet.</p>`}
                </div>
            </div>
        </div>
    `;
    renderIcons();
}

// ==========================================
// 7. MY ACCURACY VIEW (Chart.js)
// ==========================================

function renderDynamicAccuracyView(leagueId, root) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const picks = Object.values(st.picks || {});
    let wins = 0, losses = 0, pending = 0;
    picks.forEach(pk => {
        const r = gradeDynamicGamePick(pk, st.gameLookup);
        if (r === 'win') wins++;
        else if (r === 'loss') losses++;
        else pending++;
    });
    const graded = wins + losses;
    const pct = graded ? Math.round((wins / graded) * 100) : 0;

    root.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-5 text-center flex flex-col items-center justify-center gap-2">
                <h2 class="text-sm font-black text-white">${highlightEscape(cfg.shortName)} Accuracy</h2>
                <div class="w-40 h-40 relative"><canvas id="dyn-acc-chart-${leagueId}"></canvas></div>
                <p class="text-3xl font-black text-emerald-400 rs-score-num">${pct}%</p>
                <p class="text-xs font-bold text-slate-400">${wins}-${losses} graded • ${pending} pending</p>
            </div>
            <div class="md:col-span-2 bg-[#121215] border border-white/[0.08] rounded-2xl p-4 space-y-2.5">
                <h3 class="text-sm font-black text-white">Recent Picks Log</h3>
                <div class="space-y-1.5 max-h-72 overflow-y-auto no-scrollbar">
                    ${picks.length ? picks.slice().reverse().map(pk => {
                        const r = gradeDynamicGamePick(pk, st.gameLookup);
                        return `<div class="flex items-center justify-between px-3 py-2 rounded-xl bg-black/40 border border-white/[0.06] text-xs">
                            <span class="text-slate-300 truncate">${highlightEscape(pk.away)} @ ${highlightEscape(pk.home)} • <strong class="text-white">${highlightEscape(pk.pick)}</strong></span>
                            <span class="px-2 py-0.5 rounded font-black uppercase text-[10px] ${r === 'win' ? 'bg-emerald-500/20 text-emerald-400' : r === 'loss' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-400'}">${r}</span>
                        </div>`;
                    }).join('') : `<p class="text-xs text-slate-500 py-8 text-center">Lock in your first ${cfg.shortName} picks to track live accuracy.</p>`}
                </div>
            </div>
        </div>
    `;

    if (typeof Chart !== 'undefined') {
        const canvas = document.getElementById(`dyn-acc-chart-${leagueId}`);
        if (canvas) {
            if (st.charts.acc) { try { st.charts.acc.destroy(); } catch (e) {} }
            st.charts.acc = new Chart(canvas.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: ['Wins', 'Losses', 'Pending'],
                    datasets: [{
                        data: [wins || 0, losses || 0, (wins === 0 && losses === 0 && pending === 0) ? 1 : pending],
                        backgroundColor: ['#4DFFBC', '#FF4D4D', '#334155'],
                        borderWidth: 0,
                    }],
                },
                options: { responsive: true, maintainAspectRatio: false, cutout: '72%', plugins: { legend: { display: false } } },
            });
        }
    }
    renderIcons();
}

// Futures Picks view is implemented in js/futures.js (renderDynamicFuturesView)
