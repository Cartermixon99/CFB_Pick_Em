// ==========================================
// CFB TITLE BELT & MACGUFFIN TROPHY TRACKER
// ==========================================

let trophiesDataset = null;
let trophiesLiveHolders = null;
let activeTrophyId = 'linear_1869';
let trophyViewMode = 'timeline'; // 'timeline' | 'leaderboard'
let trophyTimelineFilter = '';
let trophyTimelineLimit = 40;
let trophiesListenerAttached = false;

async function ensureTrophiesLoaded() {
    if (!trophiesListenerAttached && typeof db !== 'undefined') {
        trophiesListenerAttached = true;
        try {
            const onUpdate = (typeof debounceFn === 'function')
                ? debounceFn(() => {
                    const sec = document.getElementById('lab-trophies-view');
                    if (sec && !sec.classList.contains('hidden')) renderTrophiesView();
                }, 250)
                : () => {
                    const sec = document.getElementById('lab-trophies-view');
                    if (sec && !sec.classList.contains('hidden')) renderTrophiesView();
                };
            db.ref('live_feeds/trophies').on('value', (snap) => {
                const val = snap.val();
                if (val && val.holders) {
                    trophiesLiveHolders = val.holders;
                    onUpdate();
                }
            }, () => {});
        } catch (e) {}
    }
    if (trophiesDataset) return trophiesDataset;

    trophiesDataset = (typeof fetchJsonWithCache === 'function')
        ? await fetchJsonWithCache('data/trophies.json', 'trophies_v1', 30 * 60 * 1000)
        : await fetch('data/trophies.json').then(r => { if (!r.ok) throw new Error(`Failed (${r.status})`); return r.json(); });
    return trophiesDataset;
}

function getActiveBeltHoldersForGame(game) {
    if (!trophiesDataset || !trophiesDataset.trophies || !game) return [];
    const home = cleanTeamName(game.home);
    const away = cleanTeamName(game.away);
    const matches = [];
    ['linear_1869', 'wooden_spoon', 'turnover_chain'].forEach(tid => {
        const t = trophiesDataset.trophies[tid];
        if (!t) return;
        const holder = cleanTeamName((trophiesLiveHolders?.[tid]?.current_holder) || t.current_holder);
        if (holder && (holder === home || holder === away)) {
            matches.push({ id: tid, name: t.name, holder, isSpoon: t.type === 'reverse_linear' });
        }
    });
    return matches;
}

function shareTrophyCard() {
    const t = trophiesDataset?.trophies?.[activeTrophyId];
    if (!t || typeof copyOrShareText !== 'function') return;
    const holder = (trophiesLiveHolders?.[t.id]?.current_holder) || t.current_holder;
    const text = `🏆 ${t.name}\nCurrent Holder: ${holder} (${t.current_defenses || 0} ${t.type === 'reverse_linear' ? 'losses endured' : 'defenses'})\nTotal Transfers: ${t.total_transfers || 0}\n${window.location.origin}/?tab=lab&sub=trophies`;
    copyOrShareText(t.name, text);
}

function selectTrophy(trophyId) {
    activeTrophyId = trophyId;
    trophyTimelineLimit = 40;
    renderTrophiesView();
}

function setTrophyViewMode(mode) {
    trophyViewMode = mode;
    renderTrophiesView();
}

function updateTrophyFilter(val) {
    trophyTimelineFilter = String(val || '').trim().toLowerCase();
    trophyTimelineLimit = 60;
    if (trophyViewMode === 'timeline' && document.getElementById('trophy-timeline-body')) {
        renderTrophyTimelineBody();
    } else {
        renderTrophiesView();
    }
}

function showAllTrophyHistory() {
    trophyTimelineLimit = 10000;
    if (document.getElementById('trophy-timeline-body')) {
        renderTrophyTimelineBody();
    } else {
        renderTrophiesView();
    }
}

function findMatchingCfbGameForHolder(holder, nextDefense) {
    const cleanHolder = cleanTeamName(holder);
    const games = Object.values(cfbGamesByWeek || {}).flat();
    if (nextDefense && nextDefense.opponent) {
        const oppClean = cleanTeamName(nextDefense.opponent);
        const match = games.find(g => {
            const h = cleanTeamName(g.home);
            const a = cleanTeamName(g.away);
            return (h === cleanHolder && a === oppClean) || (a === cleanHolder && h === oppClean);
        });
        if (match) return match;
    }
    return games.find(g => !g.isCompleted && (cleanTeamName(g.home) === cleanHolder || cleanTeamName(g.away) === cleanHolder)) || null;
}

function formatCountdownLabel(isoDate) {
    if (!isoDate) return 'Schedule TBD';
    const dt = new Date(isoDate);
    if (isNaN(dt.getTime())) return String(isoDate);
    const diffMs = dt.getTime() - Date.now();
    if (diffMs <= 0) return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const days = Math.floor(diffMs / 86400000);
    const hrs = Math.floor((diffMs % 86400000) / 3600000);
    if (days > 0) return `In ${days}d ${hrs}h`;
    const mins = Math.floor((diffMs % 3600000) / 60000);
    return `In ${hrs}h ${mins}m`;
}

async function renderTrophiesView() {
    const container = document.getElementById('lab-trophies-view');
    if (!container) return;

    if (!trophiesDataset) {
        container.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-500">Loading 1869–present title lineages...</div>`;
        try {
            await ensureTrophiesLoaded();
        } catch (err) {
            container.innerHTML = renderEmptyState('Trophy Data Unavailable', 'Run scripts/build_title_belts.py to generate data/trophies.json.', 'award');
            renderIcons();
            return;
        }
    }

    const trophies = trophiesDataset.trophies || {};
    const trophyList = Object.values(trophies);
    if (!trophyList.length) {
        container.innerHTML = renderEmptyState('No Trophies Found', 'No trophy records were found in data/trophies.json.', 'award');
        renderIcons();
        return;
    }
    if (!trophies[activeTrophyId]) activeTrophyId = trophyList[0].id;

    const trophy = { ...trophies[activeTrophyId] };
    if (trophiesLiveHolders && trophiesLiveHolders[trophy.id]) {
        Object.assign(trophy, trophiesLiveHolders[trophy.id]);
    }

    const holder = trophy.current_holder || 'TBD';
    const colors = (typeof cfbColors !== 'undefined' && cfbColors[holder]) ? cfbColors[holder] : { primary: '#0F172A', secondary: '#FFFFFF' };
    const matchedGame = findMatchingCfbGameForHolder(holder, trophy.next_defense);
    const nextOpp = matchedGame
        ? (cleanTeamName(matchedGame.home) === cleanTeamName(holder) ? matchedGame.away : matchedGame.home)
        : (trophy.next_defense?.opponent || 'TBD');
    const nextDate = matchedGame?.dateObj ? matchedGame.dateObj.toISOString() : trophy.next_defense?.start_date;
    const spreadText = (matchedGame && Number.isFinite(matchedGame.spread))
        ? `${cleanTeamName(matchedGame.home)} ${matchedGame.spread > 0 ? '+' : ''}${matchedGame.spread}`
        : null;

    const selectorPills = trophyList.map(t => {
        const active = t.id === trophy.id;
        return `<button type="button" onclick="selectTrophy(decodeURIComponent('${encodeURIComponent(t.id)}'))" class="min-h-[44px] px-3.5 py-2 rounded-xl font-bold text-xs whitespace-nowrap transition-all duration-150 active:scale-[0.98] cursor-pointer flex items-center gap-1.5 border ${active ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">
            <i data-lucide="${highlightEscape(t.icon || 'award')}" class="w-3.5 h-3.5"></i>
            <span>${highlightEscape(t.name)}</span>
        </button>`;
    }).join('');

    const seriesPill = trophy.series_record
        ? `<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/25 text-xs font-extrabold">
            <span>Series: ${highlightEscape(trophy.teams[0])} ${trophy.series_record[trophy.teams[0]] || 0} - ${trophy.series_record[trophy.teams[1]] || 0} ${highlightEscape(trophy.teams[1])}${trophy.series_record.ties ? ` (${trophy.series_record.ties}T)` : ''}</span>
           </div>`
        : '';

    const heroHTML = `
        <div class="rounded-2xl p-5 sm:p-6 shadow-md border border-black/10 relative overflow-hidden" style="background-color:${colors.primary}; color:${colors.secondary}">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
                <div class="flex items-center gap-4 min-w-0">
                    <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0 p-2">
                        ${renderTeamLogo(holder, 'w-12 h-12 sm:w-16 sm:h-16')}
                    </div>
                    <div class="min-w-0">
                        <div class="flex items-center flex-wrap gap-2 mb-1">
                            <span class="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-black/25">Current Holder</span>
                            ${trophy.type === 'reverse_linear' ? '<span class="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-amber-400 text-slate-950">Reverse Linear</span>' : ''}
                        </div>
                        <h3 class="text-2xl sm:text-3xl font-black tracking-tight truncate">${highlightEscape(holder)}</h3>
                        <p class="text-xs sm:text-sm font-semibold opacity-90 mt-0.5">${highlightEscape(trophy.subtitle || '')}</p>
                        <div class="flex flex-wrap items-center gap-2 mt-3">
                            <span class="px-2.5 py-1 rounded-lg bg-black/25 text-xs font-black">${trophy.current_defenses || 0} ${trophy.type === 'reverse_linear' ? 'Losses Endured' : 'Successful Defenses'}</span>
                            ${trophy.reign_start ? `<span class="px-2.5 py-1 rounded-lg bg-black/25 text-xs font-bold">Since ${highlightEscape(trophy.reign_start)}</span>` : ''}
                            <span class="px-2.5 py-1 rounded-lg bg-black/25 text-xs font-bold">${trophy.total_transfers || 0} Total Transfers</span>
                            ${seriesPill}
                        </div>
                    </div>
                </div>
                <div class="bg-black/25 backdrop-blur-sm border border-white/15 rounded-xl p-4 min-w-[210px] shrink-0 space-y-2">
                    <div>
                        <p class="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">Next Defense</p>
                        <div class="flex items-center gap-2">
                            ${nextOpp !== 'TBD' ? renderTeamLogo(nextOpp, 'w-7 h-7') : ''}
                            <span class="font-black text-base truncate">${nextOpp !== 'TBD' ? `vs ${highlightEscape(nextOpp)}` : 'Offseason / TBD'}</span>
                        </div>
                        <p class="text-xs font-bold opacity-90 mt-1.5">${formatCountdownLabel(nextDate)}</p>
                        ${spreadText ? `<p class="text-[11px] font-mono font-bold mt-1 px-2 py-0.5 rounded bg-white/15 inline-block">Line: ${highlightEscape(spreadText)}</p>` : ''}
                    </div>
                    <button type="button" onclick="shareTrophyCard()" class="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]">
                        <i data-lucide="share-2" class="w-3.5 h-3.5"></i> Share Holder
                    </button>
                </div>
            </div>
        </div>
    `;

    const { html: timelineHTML, totalCount } = buildTrophyTimelineHtml(trophy);

    const lbRows = trophy.leaderboard || [];
    const leaderboardHTML = lbRows.length
        ? `<div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs sm:text-sm">
                    <thead class="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                        <tr>
                            <th class="p-3">#</th>
                            <th class="p-3">Program</th>
                            <th class="p-3 text-right">${trophy.type === 'reverse_linear' ? 'Games Held' : 'Defenses'}</th>
                            <th class="p-3 text-right">Reigns</th>
                            <th class="p-3 text-right">Longest Reign</th>
                            <th class="p-3 text-right">Last Held</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${lbRows.slice(0, 50).map((row, idx) => `<tr class="hover:bg-slate-50 ${row.team === holder ? 'bg-purple-50/70' : ''}">
                            <td class="p-3 font-black text-slate-400">${idx + 1}</td>
                            <td class="p-3 font-black text-slate-900">
                                <div class="flex items-center gap-2">
                                    ${renderTeamLogo(row.team, 'w-6 h-6')}
                                    <span>${highlightEscape(row.team)}</span>
                                    ${row.team === holder ? '<span class="px-1.5 py-0.5 rounded bg-purple-600 text-white text-[9px] font-black uppercase">Holder</span>' : ''}
                                </div>
                            </td>
                            <td class="p-3 text-right font-mono font-black text-purple-700">${row.total_defenses}</td>
                            <td class="p-3 text-right font-mono font-bold text-slate-700">${row.reigns}</td>
                            <td class="p-3 text-right font-mono font-bold text-slate-700">${row.longest_reign}</td>
                            <td class="p-3 text-right font-mono text-slate-500">${row.last_held_season || '-'}</td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>`
        : renderEmptyState('No Leaderboard Data', 'No reigns recorded yet.', 'award');

    container.innerHTML = `
        <div class="space-y-4">
            <div class="overflow-x-auto no-scrollbar pb-1">
                <div class="flex items-center gap-2 min-w-max">${selectorPills}</div>
            </div>
            ${heroHTML}
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-3">
                <div class="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg self-start">
                    <button type="button" onclick="setTrophyViewMode('timeline')" class="min-h-[44px] px-3.5 py-2 rounded-md font-bold text-xs transition-all duration-150 active:scale-[0.98] cursor-pointer ${trophyViewMode === 'timeline' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">Lineage Timeline (<span id="trophy-timeline-count">${totalCount}</span>)</button>
                    <button type="button" onclick="setTrophyViewMode('leaderboard')" class="min-h-[44px] px-3.5 py-2 rounded-md font-bold text-xs transition-all duration-150 active:scale-[0.98] cursor-pointer ${trophyViewMode === 'leaderboard' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">All-Time Leaderboard</button>
                </div>
                ${trophyViewMode === 'timeline' ? `<input type="search" value="${highlightEscape(trophyTimelineFilter)}" oninput="updateTrophyFilter(this.value)" placeholder="Filter by team, year, or bowl..." class="w-full sm:w-64 px-3 py-2 text-base sm:text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500">` : ''}
            </div>
            <div id="trophy-timeline-body">${trophyViewMode === 'timeline' ? timelineHTML : leaderboardHTML}</div>
        </div>
    `;
    renderIcons();
}

function buildTrophyTimelineHtml(trophy) {
    const allNodes = (trophy.history_nodes || []).slice().reverse();
    const filteredNodes = trophyTimelineFilter
        ? allNodes.filter(n =>
            String(n.new_holder || '').toLowerCase().includes(trophyTimelineFilter) ||
            String(n.old_holder || '').toLowerCase().includes(trophyTimelineFilter) ||
            String(n.season || '').includes(trophyTimelineFilter) ||
            String(n.notes || '').toLowerCase().includes(trophyTimelineFilter)
        )
        : allNodes;
    const visibleNodes = filteredNodes.slice(0, trophyTimelineLimit);
    const html = visibleNodes.length
        ? `<div class="relative pl-6 sm:pl-8 space-y-3 before:content-[''] before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            ${visibleNodes.map(node => {
                const isOrigin = node.old_holder === 'Origin';
                const upsetBadge = (node.upset_magnitude && node.upset_magnitude >= 3)
                    ? `<span class="px-2 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-black uppercase">Upset +${node.upset_magnitude}</span>`
                    : '';
                return `<div class="relative bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-xs hover:border-purple-300 transition-all">
                    <span class="absolute -left-[22px] sm:-left-[26px] top-5 w-3 h-3 rounded-full ${isOrigin ? 'bg-amber-400' : 'bg-purple-600'} ring-4 ring-slate-50"></span>
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="text-xs font-mono font-bold text-slate-500">${highlightEscape(node.date || String(node.season))}</span>
                            <span class="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">Wk ${node.week || 1}${node.season_type === 'postseason' ? ' Bowl/Post' : ''}</span>
                            ${upsetBadge}
                        </div>
                        <span class="text-xs font-black font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">${highlightEscape(node.score || '')}</span>
                    </div>
                    <div class="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <div class="flex items-center gap-1.5 font-black text-sm text-slate-900">
                            ${renderTeamLogo(node.new_holder, 'w-6 h-6')}
                            <span>${highlightEscape(node.new_holder)}</span>
                        </div>
                        <span class="text-xs font-bold text-slate-400">${isOrigin ? 'claimed inaugural trophy over' : (trophy.type === 'reverse_linear' ? 'received spoon from' : 'took belt from')}</span>
                        ${!isOrigin ? `<div class="flex items-center gap-1.5 font-bold text-sm text-slate-600">
                            ${renderTeamLogo(node.old_holder, 'w-5 h-5')}
                            <span>${highlightEscape(node.old_holder)}</span>
                        </div>` : '<span class="font-bold text-sm text-slate-600">Princeton</span>'}
                    </div>
                    <div class="flex flex-wrap items-center gap-3 mt-2 text-[11px] font-semibold text-slate-500">
                        ${!isOrigin ? `<span>Prior reign: <b class="text-slate-700">${node.defenses}</b> ${trophy.type === 'reverse_linear' ? 'losses' : 'defenses'}</span>` : ''}
                        ${node.location ? `<span>• ${highlightEscape(node.location)}</span>` : ''}
                        ${node.notes ? `<span class="text-purple-700 font-bold">• ${highlightEscape(node.notes)}</span>` : ''}
                    </div>
                </div>`;
            }).join('')}
            ${filteredNodes.length > visibleNodes.length ? `<button type="button" onclick="showAllTrophyHistory()" class="w-full min-h-[44px] py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all cursor-pointer">Show All ${filteredNodes.length} Transfers (showing ${visibleNodes.length})</button>` : ''}
        </div>`
        : renderEmptyState('No Matching Transfers', 'Try clearing your search filter.', 'search');
    return { html, totalCount: filteredNodes.length };
}

function renderTrophyTimelineBody() {
    const bodyEl = document.getElementById('trophy-timeline-body');
    const trophy = trophiesDataset?.trophies?.[activeTrophyId];
    if (!bodyEl || !trophy) return;
    const { html, totalCount } = buildTrophyTimelineHtml(trophy);
    const countEl = document.getElementById('trophy-timeline-count');
    if (countEl) countEl.innerText = String(totalCount);
    bodyEl.innerHTML = html;
    renderIcons();
}
