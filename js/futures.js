// ==========================================
// EXPANDED MULTI-LEAGUE FUTURES PICKS ENGINE
// Championship, Awards, Conference Champs, Win Totals O/U & Community Board
// ==========================================

let activeFuturesSubTab = 'champs'; // 'champs' | 'conferences' | 'wintotals' | 'community'
let futuresTeamSearchQuery = '';
let futuresActivePickerKey = '';

const FUTURES_MARKETS_BY_LEAGUE = {
    CBB: {
        champs: [
            { key: 'champ', label: 'National Champion', desc: 'NCAA Tournament Champion', type: 'team', defaultOdds: '+900' },
            { key: 'runner_up', label: 'National Runner-Up', desc: 'Title Game Finalist', type: 'team', defaultOdds: '+500' },
            { key: 'final4_1', label: 'Final Four Lock #1', desc: 'Reach San Antonio / Final Four', type: 'team', defaultOdds: '+220' },
            { key: 'final4_2', label: 'Final Four Lock #2', desc: 'Reach Final Four', type: 'team', defaultOdds: '+260' },
            { key: 'cinderella', label: 'Cinderella / Double-Digit Seed', desc: '10+ Seed to Sweet 16 or deeper', type: 'team', defaultOdds: '+450' },
            { key: 'poy', label: 'National Player of the Year', desc: 'Wooden / Naismith Award', type: 'text', placeholder: 'e.g. Cooper Flagg, Johni Broome...', defaultOdds: '+350' },
        ],
        conferences: [
            { key: 'conf_sec', label: 'SEC Champion' },
            { key: 'conf_b10', label: 'Big Ten Champion' },
            { key: 'conf_b12', label: 'Big 12 Champion' },
            { key: 'conf_acc', label: 'ACC Champion' },
            { key: 'conf_be', label: 'Big East Champion' },
            { key: 'conf_mwc', label: 'Mountain West Champion' },
        ],
        wintotals: [
            { team: 'Duke Blue Devils', line: 26.5 },
            { team: 'Auburn Tigers', line: 25.5 },
            { team: 'Houston Cougars', line: 26.5 },
            { team: 'Florida Gators', line: 25.5 },
            { team: 'Alabama Crimson Tide', line: 24.5 },
            { team: 'Tennessee Volunteers', line: 24.5 },
            { team: 'UConn Huskies', line: 23.5 },
            { team: 'Georgia Bulldogs', line: 19.5 },
        ],
    },
    CBASE: {
        champs: [
            { key: 'cws_champ', label: 'College World Series Champion', desc: 'National Champion in Omaha', type: 'team', defaultOdds: '+750' },
            { key: 'cws_runner_up', label: 'CWS Finals Runner-Up', desc: 'Omaha Championship Series Finalist', type: 'team', defaultOdds: '+450' },
            { key: 'omaha_lock', label: 'Omaha Eight Lock', desc: 'Reach Charles Schwab Field', type: 'team', defaultOdds: '+180' },
            { key: 'omaha_darkhorse', label: 'Omaha Dark Horse', desc: 'Non-top-8 national seed to Omaha', type: 'team', defaultOdds: '+650' },
            { key: 'golden_spikes', label: 'Golden Spikes Award', desc: 'Top Amateur Baseball Player', type: 'text', placeholder: 'Enter player name...', defaultOdds: '+400' },
        ],
        conferences: [
            { key: 'conf_sec', label: 'SEC Baseball Champion' },
            { key: 'conf_acc', label: 'ACC Baseball Champion' },
            { key: 'conf_b12', label: 'Big 12 Baseball Champion' },
            { key: 'conf_b10', label: 'Big Ten Baseball Champion' },
            { key: 'conf_sbc', label: 'Sun Belt Champion' },
            { key: 'conf_aac', label: 'American Champion' },
        ],
        wintotals: [
            { team: 'Tennessee Volunteers', line: 44.5 },
            { team: 'Texas A&M Aggies', line: 43.5 },
            { team: 'LSU Tigers', line: 43.5 },
            { team: 'Arkansas Razorbacks', line: 42.5 },
            { team: 'Georgia Bulldogs', line: 39.5 },
            { team: 'Florida Gators', line: 40.5 },
            { team: 'Texas Longhorns', line: 41.5 },
            { team: 'Virginia Cavaliers', line: 41.5 },
        ],
    },
    NBA: {
        champs: [
            { key: 'champ', label: 'NBA Finals Champion', desc: 'Larry O\'Brien Trophy Winner', type: 'team', defaultOdds: '+450' },
            { key: 'east', label: 'Eastern Conference Champion', desc: 'Reach NBA Finals from East', type: 'team', defaultOdds: '+220' },
            { key: 'west', label: 'Western Conference Champion', desc: 'Reach NBA Finals from West', type: 'team', defaultOdds: '+240' },
            { key: 'cup', label: 'NBA Cup / In-Season Winner', desc: 'Emirates NBA Cup Champion', type: 'team', defaultOdds: '+600' },
            { key: 'mvp', label: 'Regular Season MVP', desc: 'Michael Jordan Trophy', type: 'text', placeholder: 'e.g. Shai Gilgeous-Alexander, Nikola Jokic...', defaultOdds: '+250' },
            { key: 'dpoy', label: 'Defensive Player of the Year', desc: 'Hakeem Olajuwon Trophy', type: 'text', placeholder: 'e.g. Victor Wembanyama...', defaultOdds: '+200' },
            { key: 'roy', label: 'Rookie of the Year', desc: 'Wilt Chamberlain Trophy', type: 'text', placeholder: 'Enter rookie name...', defaultOdds: '+300' },
        ],
        conferences: [
            { key: 'div_atl', label: 'Atlantic Division' },
            { key: 'div_cen', label: 'Central Division' },
            { key: 'div_se', label: 'Southeast Division' },
            { key: 'div_nw', label: 'Northwest Division' },
            { key: 'div_pac', label: 'Pacific Division' },
            { key: 'div_sw', label: 'Southwest Division' },
        ],
        wintotals: [
            { team: 'Boston Celtics', line: 57.5 },
            { team: 'Oklahoma City Thunder', line: 57.5 },
            { team: 'Cleveland Cavaliers', line: 54.5 },
            { team: 'New York Knicks', line: 51.5 },
            { team: 'Denver Nuggets', line: 49.5 },
            { team: 'Dallas Mavericks', line: 48.5 },
            { team: 'Atlanta Hawks', line: 40.5 },
            { team: 'Los Angeles Lakers', line: 45.5 },
        ],
    },
    NHL: {
        champs: [
            { key: 'champ', label: 'Stanley Cup Champion', desc: 'Lift Lord Stanley\'s Cup', type: 'team', defaultOdds: '+750' },
            { key: 'east', label: 'Eastern Conference Champion', desc: 'Prince of Wales Trophy', type: 'team', defaultOdds: '+350' },
            { key: 'west', label: 'Western Conference Champion', desc: 'Clarence S. Campbell Bowl', type: 'team', defaultOdds: '+350' },
            { key: 'presidents', label: 'Presidents\' Trophy', desc: 'Best Regular Season Record', type: 'team', defaultOdds: '+500' },
            { key: 'hart', label: 'Hart Trophy (MVP)', desc: 'Most Valuable Player', type: 'text', placeholder: 'e.g. Connor McDavid, Nathan MacKinnon...', defaultOdds: '+280' },
            { key: 'vezina', label: 'Vezina Trophy', desc: 'Top Goaltender', type: 'text', placeholder: 'e.g. Connor Hellebuyck...', defaultOdds: '+320' },
        ],
        conferences: [
            { key: 'div_atl', label: 'Atlantic Division' },
            { key: 'div_met', label: 'Metropolitan Division' },
            { key: 'div_cen', label: 'Central Division' },
            { key: 'div_pac', label: 'Pacific Division' },
        ],
        wintotals: [
            { team: 'Florida Panthers', line: 48.5 },
            { team: 'Edmonton Oilers', line: 49.5 },
            { team: 'Dallas Stars', line: 49.5 },
            { team: 'Carolina Hurricanes', line: 48.5 },
            { team: 'Colorado Avalanche', line: 47.5 },
            { team: 'New York Rangers', line: 46.5 },
            { team: 'Winnipeg Jets', line: 48.5 },
            { team: 'Toronto Maple Leafs', line: 47.5 },
        ],
    },
};

function findTeamInDirectory(leagueId, name) {
    const dir = (typeof ensureDynamicRankingsDirectory === 'function') ? ensureDynamicRankingsDirectory(leagueId) : [];
    const target = String(name || '').trim().toLowerCase();
    return dir.find(t =>
        String(t.name || '').toLowerCase() === target ||
        String(t.shortName || '').toLowerCase() === target
    ) || null;
}

function getFuturePickValue(st, key) {
    const raw = st.futuresPicks?.[key];
    if (!raw) return { selection: '', units: 1 };
    if (typeof raw === 'string') return { selection: raw, units: 1 };
    return {
        selection: raw.selection || '',
        units: Number.isFinite(Number(raw.units)) ? Number(raw.units) : 1,
    };
}

function setFuturePick(leagueId, key, selection, units = null) {
    const st = ensureDynamicLeagueState(leagueId);
    if (!selection) {
        delete st.futuresPicks[key];
    } else {
        const prev = getFuturePickValue(st, key);
        st.futuresPicks[key] = {
            selection,
            units: units !== null ? Number(units) : prev.units,
            ts: new Date().toISOString(),
        };
    }
    futuresActivePickerKey = '';
    futuresTeamSearchQuery = '';
    syncDynamicLeagueToFirebase(leagueId, 'Future pick saved!');
    renderDynamicFuturesView(leagueId, document.getElementById('section-dynamic-league'));
}

function setFutureWinTotal(leagueId, teamName, line, side) {
    const key = `wt_${teamName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    const st = ensureDynamicLeagueState(leagueId);
    const cur = getFuturePickValue(st, key);
    if (cur.selection === side) {
        delete st.futuresPicks[key];
    } else {
        st.futuresPicks[key] = {
            selection: side,
            line,
            team: teamName,
            units: cur.units || 1,
            ts: new Date().toISOString(),
        };
    }
    syncDynamicLeagueToFirebase(leagueId, `${teamName} ${side} ${line} saved!`);
    renderDynamicFuturesView(leagueId, document.getElementById('section-dynamic-league'));
}

function setFuturesSubTab(leagueId, sub) {
    activeFuturesSubTab = sub;
    futuresActivePickerKey = '';
    futuresTeamSearchQuery = '';
    renderDynamicFuturesView(leagueId, document.getElementById('section-dynamic-league'));
}

function toggleFutureTeamPicker(leagueId, key) {
    futuresActivePickerKey = (futuresActivePickerKey === key) ? '' : key;
    futuresTeamSearchQuery = '';
    renderDynamicFuturesView(leagueId, document.getElementById('section-dynamic-league'));
    setTimeout(() => {
        const inp = document.getElementById(`future-search-${key}`);
        if (inp) inp.focus();
    }, 30);
}

function filterFutureTeamPicker(leagueId, key, query) {
    futuresTeamSearchQuery = query;
    const host = document.getElementById(`future-dropdown-${key}`);
    if (!host) return;
    const dir = (typeof ensureDynamicRankingsDirectory === 'function') ? ensureDynamicRankingsDirectory(leagueId) : [];
    const q = String(query || '').trim().toLowerCase();
    const matches = dir.filter(t => !q || String(t.name || '').toLowerCase().includes(q) || String(t.abbr || '').toLowerCase().includes(q)).slice(0, 15);
    host.innerHTML = matches.length ? matches.map(t => `
        <button type="button" data-team="${highlightEscape(t.name)}" onclick="setFuturePick('${leagueId}', '${key}', this.dataset.team)"
            class="w-full px-3 py-2 text-left text-xs font-bold text-slate-200 hover:bg-white/[0.08] flex items-center gap-2 cursor-pointer border-b border-white/[0.05] last:border-b-0">
            ${t.logo ? `<img src="${highlightEscape(t.logo)}" alt="" class="w-4 h-4 object-contain">` : ''}
            <span class="truncate">${highlightEscape(t.name)}</span>
        </button>
    `).join('') : `<div class="p-3 text-xs text-slate-500 text-center">No matching teams</div>`;
}

function shareDynamicFutures(leagueId) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const spec = FUTURES_MARKETS_BY_LEAGUE[leagueId] || { champs: [], conferences: [], wintotals: [] };
    const lines = [`${cfg.emoji} ${cfg.shortName} ${cfg.seasonLabel} Futures`, '━━━━━━━━━━'];

    [...spec.champs, ...spec.conferences].forEach(m => {
        const val = getFuturePickValue(st, m.key);
        if (val.selection) {
            lines.push(`• ${m.label}: ${val.selection}${val.units > 1 ? ` (${val.units}u)` : ''}`);
        }
    });
    spec.wintotals.forEach(w => {
        const key = `wt_${w.team.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
        const val = getFuturePickValue(st, key);
        if (val.selection) {
            lines.push(`• ${w.team} ${val.selection} ${w.line}`);
        }
    });

    if (lines.length === 2) lines.push('(No futures locked in yet)');
    lines.push('━━━━━━━━━━', 'Shared via Carter\'s Sports');
    if (typeof copyOrShareText === 'function') copyOrShareText(`${cfg.shortName} Futures`, lines.join('\n'));
}

function getCommunityFuturesConsensus(leagueId, key) {
    const st = ensureDynamicLeagueState(leagueId);
    const players = st.leaderboardData.length ? st.leaderboardData : (currentUser ? [{ username: currentUser, futuresPicks: st.futuresPicks }] : []);
    const counts = {};
    let total = 0;
    players.forEach(p => {
        const raw = p.futuresPicks?.[key];
        const sel = typeof raw === 'string' ? raw : raw?.selection;
        if (sel) {
            counts[sel] = (counts[sel] || 0) + 1;
            total++;
        }
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return { total, top: sorted.slice(0, 3) };
}

function renderDynamicFuturesView(leagueId, root) {
    if (!root) return;
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const spec = FUTURES_MARKETS_BY_LEAGUE[leagueId] || { champs: [], conferences: [], wintotals: [] };
    const dir = (typeof ensureDynamicRankingsDirectory === 'function') ? ensureDynamicRankingsDirectory(leagueId) : [];

    const allPickedKeys = Object.keys(st.futuresPicks || {}).filter(k => {
        const v = getFuturePickValue(st, k);
        return Boolean(v.selection);
    });
    const totalUnits = allPickedKeys.reduce((s, k) => s + getFuturePickValue(st, k).units, 0);
    const playersCount = st.leaderboardData.filter(p => p.futuresPicks && Object.keys(p.futuresPicks).length).length;

    const renderTeamMarketCard = (m) => {
        const val = getFuturePickValue(st, m.key);
        const teamMeta = val.selection && m.type !== 'text' ? findTeamInDirectory(leagueId, val.selection) : null;
        const consensus = getCommunityFuturesConsensus(leagueId, m.key);
        const isOpen = futuresActivePickerKey === m.key;

        return `
            <div class="rs-card p-4 space-y-3">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <h3 class="text-sm font-black text-white">${highlightEscape(m.label)}</h3>
                        ${m.desc ? `<p class="text-[11px] text-slate-400">${highlightEscape(m.desc)}</p>` : ''}
                    </div>
                    ${m.defaultOdds ? `<span class="px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-[10px] font-mono font-bold text-purple-300 shrink-0">${highlightEscape(m.defaultOdds)}</span>` : ''}
                </div>

                ${m.type === 'text' ? `
                    <input type="text" value="${highlightEscape(val.selection)}" placeholder="${highlightEscape(m.placeholder || 'Enter selection...')}"
                        onchange="setFuturePick('${leagueId}', '${m.key}', this.value)"
                        class="w-full px-3 py-2.5 rounded-xl bg-black border border-white/[0.12] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500">
                ` : `
                    <div class="relative">
                        <button type="button" onclick="toggleFutureTeamPicker('${leagueId}', '${m.key}')"
                            class="w-full min-h-[44px] px-3 py-2 rounded-xl bg-black border ${val.selection ? 'border-purple-500/60' : 'border-white/[0.12]'} flex items-center justify-between gap-2 cursor-pointer text-left">
                            <div class="flex items-center gap-2 min-w-0">
                                ${teamMeta?.logo ? `<img src="${highlightEscape(teamMeta.logo)}" alt="" class="w-5 h-5 object-contain shrink-0">` : ''}
                                <span class="text-xs sm:text-sm font-bold truncate ${val.selection ? 'text-white' : 'text-slate-500'}">${val.selection ? highlightEscape(val.selection) : 'Select team...'}</span>
                            </div>
                            <i data-lucide="${isOpen ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4 text-slate-400 shrink-0"></i>
                        </button>
                        ${isOpen ? `
                            <div class="mt-1.5 rounded-xl bg-[#18181d] border border-white/[0.12] overflow-hidden shadow-2xl">
                                <input id="future-search-${m.key}" type="search" autocomplete="off" placeholder="Search ${highlightEscape(cfg.shortName)} teams..."
                                    oninput="filterFutureTeamPicker('${leagueId}', '${m.key}', this.value)"
                                    class="w-full px-3 py-2 bg-black border-b border-white/[0.08] text-xs text-white placeholder-slate-500 focus:outline-none">
                                <div id="future-dropdown-${m.key}" class="max-h-48 overflow-y-auto no-scrollbar">
                                    ${dir.slice(0, 15).map(t => `
                                        <button type="button" data-team="${highlightEscape(t.name)}" onclick="setFuturePick('${leagueId}', '${m.key}', this.dataset.team)"
                                            class="w-full px-3 py-2 text-left text-xs font-bold text-slate-200 hover:bg-white/[0.08] flex items-center gap-2 cursor-pointer border-b border-white/[0.05] last:border-b-0">
                                            ${t.logo ? `<img src="${highlightEscape(t.logo)}" alt="" class="w-4 h-4 object-contain">` : ''}
                                            <span class="truncate">${highlightEscape(t.name)}</span>
                                        </button>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}
                    </div>
                `}

                ${val.selection ? `
                    <div class="flex items-center justify-between gap-2 pt-1">
                        <div class="flex items-center gap-1">
                            <span class="text-[10px] font-bold uppercase text-slate-500 mr-1">Confidence:</span>
                            ${[1, 2, 3, 5].map(u => `
                                <button type="button" onclick="setFuturePick('${leagueId}', '${m.key}', '${highlightEscape(val.selection).replace(/'/g, "\\'")}', ${u})"
                                    class="px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${val.units === u ? 'bg-purple-600 text-white' : 'bg-white/[0.05] text-slate-400 hover:text-white'}">${u}u</button>
                            `).join('')}
                        </div>
                        <button type="button" onclick="setFuturePick('${leagueId}', '${m.key}', '')" class="text-[10px] font-bold text-rose-400 hover:text-rose-300 cursor-pointer">Clear</button>
                    </div>
                ` : ''}

                ${consensus.total > 0 ? `
                    <div class="pt-2 border-t border-white/[0.06] flex items-center gap-1.5 flex-wrap text-[10px] text-slate-400">
                        <span class="font-bold text-slate-500 uppercase">Pool:</span>
                        ${consensus.top.map(([name, cnt]) => `<span class="px-1.5 py-0.5 rounded bg-white/[0.05] text-slate-300 font-semibold">${highlightEscape(name)} (${Math.round((cnt / consensus.total) * 100)}%)</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    };

    let bodyHtml = '';
    if (activeFuturesSubTab === 'champs') {
        bodyHtml = `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${spec.champs.map(renderTeamMarketCard).join('')}</div>`;
    } else if (activeFuturesSubTab === 'conferences') {
        bodyHtml = `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${spec.conferences.map(m => renderTeamMarketCard({ ...m, type: 'team', desc: 'Regular season or tournament winner' })).join('')}</div>`;
    } else if (activeFuturesSubTab === 'wintotals') {
        bodyHtml = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${spec.wintotals.map(w => {
                    const key = `wt_${w.team.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
                    const cur = getFuturePickValue(st, key);
                    const teamMeta = findTeamInDirectory(leagueId, w.team);
                    return `
                        <div class="rs-card p-3.5 flex items-center justify-between gap-3">
                            <div class="flex items-center gap-2.5 min-w-0">
                                ${teamMeta?.logo ? `<img src="${highlightEscape(teamMeta.logo)}" alt="" class="w-7 h-7 object-contain shrink-0">` : ''}
                                <div class="min-w-0">
                                    <div class="text-xs sm:text-sm font-extrabold text-white truncate">${highlightEscape(w.team)}</div>
                                    <div class="text-[11px] font-mono text-amber-400 font-bold">Win Total: ${w.line}</div>
                                </div>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <button type="button" onclick="setFutureWinTotal('${leagueId}', '${highlightEscape(w.team).replace(/'/g, "\\'")}', ${w.line}, 'Over')"
                                    class="min-h-[38px] px-3 rounded-xl text-xs font-black border cursor-pointer transition-all ${cur.selection === 'Over' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400' : 'bg-white/[0.04] text-slate-300 border-white/[0.08] hover:bg-white/[0.08]'}">Over</button>
                                <button type="button" onclick="setFutureWinTotal('${leagueId}', '${highlightEscape(w.team).replace(/'/g, "\\'")}', ${w.line}, 'Under')"
                                    class="min-h-[38px] px-3 rounded-xl text-xs font-black border cursor-pointer transition-all ${cur.selection === 'Under' ? 'bg-rose-500/20 text-rose-300 border-rose-400' : 'bg-white/[0.04] text-slate-300 border-white/[0.08] hover:bg-white/[0.08]'}">Under</button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    } else {
        const players = st.leaderboardData.length ? st.leaderboardData : (currentUser ? [{ username: currentUser, futuresPicks: st.futuresPicks }] : []);
        const withFutures = players.filter(p => p.futuresPicks && Object.keys(p.futuresPicks).length);
        bodyHtml = withFutures.length ? `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${withFutures.map(p => {
                    const champRaw = p.futuresPicks.champ || p.futuresPicks.cws_champ;
                    const champSel = typeof champRaw === 'string' ? champRaw : champRaw?.selection;
                    const entries = Object.entries(p.futuresPicks).slice(0, 6);
                    return `
                        <div class="rs-card p-4 space-y-2.5 ${p.username === currentUser ? 'border-purple-500/40' : ''}">
                            <div class="flex items-center justify-between">
                                <span class="text-sm font-black text-white">${highlightEscape(p.username)}</span>
                                ${champSel ? `<span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-black text-amber-300">🏆 ${highlightEscape(champSel)}</span>` : ''}
                            </div>
                            <div class="space-y-1 text-xs">
                                ${entries.map(([k, v]) => {
                                    const sel = typeof v === 'string' ? v : v?.selection;
                                    if (!sel) return '';
                                    const label = [...spec.champs, ...spec.conferences].find(m => m.key === k)?.label || (v?.team ? `${v.team} (${v.line})` : k);
                                    return `<div class="flex justify-between gap-2 text-slate-400"><span class="truncate">${highlightEscape(label)}</span><strong class="text-slate-200 shrink-0">${highlightEscape(sel)}</strong></div>`;
                                }).join('')}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        ` : renderRealEmptyState('No Community Futures Yet', 'Be the first to lock in your championship, conference, and win total futures.', 'compass');
    }

    root.innerHTML = `
        <div class="space-y-4">
            <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-purple-400">${highlightEscape(cfg.seasonLabel)} • ${highlightEscape(cfg.name)}</p>
                        <h2 class="text-lg sm:text-xl font-black text-white">Season Futures Board</h2>
                    </div>
                    <div class="flex items-center gap-2">
                        <button type="button" onclick="shareDynamicFutures('${leagueId}')" class="min-h-[40px] px-3 rounded-full rs-chip text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                            <i data-lucide="share-2" class="w-3.5 h-3.5 text-purple-400"></i> Share Futures
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-2 text-center">
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5"><p class="text-[10px] text-slate-500 font-bold uppercase">Picked</p><p class="text-base font-black text-purple-400 rs-score-num">${allPickedKeys.length}</p></div>
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5"><p class="text-[10px] text-slate-500 font-bold uppercase">Units Staked</p><p class="text-base font-black text-amber-400 rs-score-num">${totalUnits}u</p></div>
                    <div class="bg-black/40 border border-white/[0.07] rounded-xl p-2.5"><p class="text-[10px] text-slate-500 font-bold uppercase">Players</p><p class="text-base font-black text-emerald-400 rs-score-num">${playersCount || (allPickedKeys.length ? 1 : 0)}</p></div>
                </div>

                <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                    ${[
                        { id: 'champs', label: 'Championship & Awards', icon: 'trophy' },
                        { id: 'conferences', label: cfg.isCollege ? 'Conference Champs' : 'Division Winners', icon: 'shield' },
                        { id: 'wintotals', label: 'Win Totals (O/U)', icon: 'trending-up' },
                        { id: 'community', label: 'Community Board', icon: 'users' },
                    ].map(t => `
                        <button type="button" onclick="setFuturesSubTab('${leagueId}', '${t.id}')"
                            class="min-h-[38px] px-3 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 ${activeFuturesSubTab === t.id ? 'bg-white text-black' : 'rs-chip'}">
                            <i data-lucide="${t.icon}" class="w-3.5 h-3.5"></i>
                            <span>${t.label}</span>
                        </button>
                    `).join('')}
                </div>
            </div>

            ${bodyHtml}
        </div>
    `;
    renderIcons();
}
