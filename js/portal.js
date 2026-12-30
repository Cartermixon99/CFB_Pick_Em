// ==========================================
// TRANSFER PORTAL ROSTER CHURN & NET TALENT DASHBOARD
// ==========================================

let portalDataset = null;
let portalSelectedTeam = 'Georgia';
let portalConfFilter = 'P4';
let portalSearchQuery = '';
let portalTierFilter = 'ALL';

async function ensurePortalLoaded() {
    if (portalDataset) return portalDataset;
    const res = await fetch('data/portal_teams.json');
    if (!res.ok) throw new Error(`Failed to load portal_teams.json (${res.status})`);
    portalDataset = await res.json();
    return portalDataset;
}

function selectPortalTeam(team) {
    portalSelectedTeam = team;
    renderPortalTeamChurnCard();
    const card = document.getElementById('portal-team-churn-card');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function setPortalConfFilter(val) {
    portalConfFilter = val;
    renderPortalLeaderboard();
}

function setPortalTierFilter(val) {
    portalTierFilter = val;
    renderPortalAlertFeed();
}

function renderPortalSankey(links) {
    const host = document.getElementById('portal-sankey-container');
    if (!host) return;
    if (!Array.isArray(links) || !links.length) {
        host.innerHTML = '<p class="text-xs text-slate-400 p-4">No conference flow links available.</p>';
        return;
    }

    if (typeof d3 === 'undefined' || typeof d3.sankey !== 'function') {
        host.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2">${links.slice(0, 10).map(l => `
            <div class="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold">
                <span>${highlightEscape(l.source)} &rarr; ${highlightEscape(l.target)}</span>
                <span class="font-mono text-purple-700">${l.value}</span>
            </div>
        `).join('')}</div>`;
        return;
    }

    host.innerHTML = '';
    const width = 760;
    const height = 340;
    const nodeNames = Array.from(new Set(links.flatMap(l => [l.source, l.target])));
    const nodeIndex = new Map(nodeNames.map((n, i) => [n, i]));

    const graph = {
        nodes: nodeNames.map(name => ({ name })),
        links: links.map(l => ({
            source: nodeIndex.get(l.source),
            target: nodeIndex.get(l.target),
            value: l.value,
        }))
    };

    const svg = d3.select(host)
        .append('svg')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .attr('class', 'w-full min-w-[560px] h-auto');

    const sankey = d3.sankey()
        .nodeWidth(16)
        .nodePadding(12)
        .extent([[12, 12], [width - 12, height - 12]]);

    const { nodes, links: sLinks } = sankey(graph);
    const palette = d3.scaleOrdinal(['#7C3AED', '#2563EB', '#059669', '#D97706', '#DC2626', '#0891B2', '#4F46E5', '#DB2777', '#64748B']);

    svg.append('g')
        .attr('fill', 'none')
        .selectAll('path')
        .data(sLinks)
        .join('path')
        .attr('d', d3.sankeyLinkHorizontal())
        .attr('stroke', d => palette(d.source.name.replace(/^(From|To)\s+/, '')))
        .attr('stroke-opacity', 0.35)
        .attr('stroke-width', d => Math.max(1.5, d.width))
        .append('title')
        .text(d => `${d.source.name} -> ${d.target.name}\nWeighted Impact: ${d.value.toFixed(1)}`);

    const nodeG = svg.append('g')
        .selectAll('g')
        .data(nodes)
        .join('g');

    nodeG.append('rect')
        .attr('x', d => d.x0)
        .attr('y', d => d.y0)
        .attr('height', d => Math.max(2, d.y1 - d.y0))
        .attr('width', d => d.x1 - d.x0)
        .attr('rx', 3)
        .attr('fill', d => palette(d.name.replace(/^(From|To)\s+/, '')))
        .append('title')
        .text(d => `${d.name}: ${d.value.toFixed(1)} Impact`);

    nodeG.append('text')
        .attr('x', d => d.x0 < width / 2 ? d.x1 + 6 : d.x0 - 6)
        .attr('y', d => (d.y1 + d.y0) / 2)
        .attr('dy', '0.35em')
        .attr('text-anchor', d => d.x0 < width / 2 ? 'start' : 'end')
        .attr('font-size', '11px')
        .attr('font-weight', '700')
        .attr('fill', '#0f172a')
        .text(d => d.name.replace(/^(From|To)\s+/, ''));
}

function renderPortalLeaderboard() {
    const tbody = document.getElementById('portal-war-tbody');
    if (!tbody || !portalDataset) return;

    const p4 = new Set(['SEC', 'Big Ten', 'Big 12', 'ACC']);
    const q = portalSearchQuery.trim().toLowerCase();
    const rows = (portalDataset.teams || []).filter(t => {
        if (portalConfFilter === 'P4' && !p4.has(t.conf)) return false;
        if (portalConfFilter !== 'ALL' && portalConfFilter !== 'P4' && t.conf !== portalConfFilter) return false;
        if (q && !t.team.toLowerCase().includes(q) && !t.conf.toLowerCase().includes(q)) return false;
        return true;
    });

    tbody.innerHTML = rows.slice(0, 70).map((t, idx) => {
        const isSel = t.team === portalSelectedTeam;
        const netCls = t.net_war >= 0 ? 'text-emerald-600' : 'text-rose-600';
        return `<tr onclick="selectPortalTeam(decodeURIComponent('${encodeURIComponent(t.team)}'))" class="cursor-pointer transition-colors ${isSel ? 'bg-purple-50' : 'hover:bg-slate-50'}">
            <td class="p-2.5 font-mono font-bold text-slate-400">${idx + 1}</td>
            <td class="p-2.5 font-black text-slate-900">
                <div class="flex items-center gap-2">
                    ${renderTeamLogo(t.team, 'w-6 h-6')}
                    <span class="truncate">${highlightEscape(t.team)}</span>
                </div>
            </td>
            <td class="p-2.5 text-xs font-semibold text-slate-500">${highlightEscape(t.conf)}</td>
            <td class="p-2.5 text-right font-mono text-xs text-emerald-700 font-bold">+${t.in_count} (${t.in_impact})</td>
            <td class="p-2.5 text-right font-mono text-xs text-rose-700 font-bold">-${t.out_count} (${t.out_impact})</td>
            <td class="p-2.5 text-right font-mono font-black ${netCls}">${t.net_war >= 0 ? '+' : ''}${t.net_war}</td>
        </tr>`;
    }).join('');
}

function renderPortalTeamChurnCard() {
    const el = document.getElementById('portal-team-churn-card');
    if (!el || !portalDataset) return;

    const team = (portalDataset.teams || []).find(t => t.team === portalSelectedTeam) || portalDataset.teams?.[0];
    if (!team) return;

    const colors = cfbColors[team.team] || { primary: '#0F172A', secondary: '#FFFFFF' };
    const posGroups = ['QB', 'RB', 'WR/TE', 'OL', 'DL/EDGE', 'LB', 'DB'];

    const posRows = posGroups.map(grp => {
        const g = team.by_pos?.[grp] || { in: 0, out: 0, in_n: 0, out_n: 0 };
        const diff = (g.in - g.out).toFixed(1);
        const hole = g.in - g.out <= -45;
        return `<div class="flex items-center justify-between px-3 py-2 rounded-lg border ${hole ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'} text-xs">
            <span class="font-black text-slate-800 w-16">${grp}</span>
            <span class="font-mono text-emerald-700 font-bold">+${g.in_n} (${g.in})</span>
            <span class="font-mono text-rose-700 font-bold">-${g.out_n} (${g.out})</span>
            <span class="font-mono font-black ${Number(diff) >= 0 ? 'text-emerald-700' : 'text-rose-700'}">${Number(diff) >= 0 ? '+' : ''}${diff}</span>
        </div>`;
    }).join('');

    const playerItem = (p, isIncoming) => {
        const tierCls = p.tier === 'Starter' ? 'bg-emerald-100 text-emerald-800' : (p.tier === 'Rotational' ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-600');
        return `<div class="flex items-center justify-between gap-2 py-2 border-b border-slate-100 last:border-0 text-xs">
            <div class="min-w-0">
                <div class="font-black text-slate-900 truncate">${highlightEscape(p.name)} <span class="text-slate-400 font-bold">(${highlightEscape(p.pos)})</span></div>
                <div class="text-[11px] text-slate-500 font-semibold truncate">${isIncoming ? `From ${highlightEscape(p.origin)}` : `To ${highlightEscape(p.destination)}`}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase ${tierCls}">${highlightEscape(p.tier)}</span>
                <span class="font-mono font-black text-slate-800">${p.impact}</span>
            </div>
        </div>`;
    };

    el.innerHTML = `
        <div class="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs">
            <div class="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3" style="background-color:${colors.primary}; color:${colors.secondary}">
                <div class="flex items-center gap-3">
                    ${renderTeamLogo(team.team, 'w-12 h-12')}
                    <div>
                        <span class="text-[10px] font-black uppercase tracking-widest opacity-80">Roster Churn Breakdown</span>
                        <h4 class="text-xl font-black">${highlightEscape(team.team)}</h4>
                    </div>
                </div>
                <div class="text-right">
                    <div class="text-[10px] font-black uppercase opacity-80">Net Portal WAR</div>
                    <div class="text-2xl font-black font-mono">${team.net_war >= 0 ? '+' : ''}${team.net_war}</div>
                </div>
            </div>
            <div class="p-4 space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${posRows}</div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                        <h5 class="text-xs font-black uppercase tracking-wider text-emerald-700 mb-2">In the Door (${team.in_count})</h5>
                        <div>${(team.top_in || []).slice(0, 6).map(p => playerItem(p, true)).join('') || '<p class="text-xs text-slate-400">No incoming commits.</p>'}</div>
                    </div>
                    <div>
                        <h5 class="text-xs font-black uppercase tracking-wider text-rose-700 mb-2">Out the Door (${team.out_count})</h5>
                        <div>${(team.top_out || []).slice(0, 6).map(p => playerItem(p, false)).join('') || '<p class="text-xs text-slate-400">No outgoing entries.</p>'}</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderPortalAlertFeed() {
    const feedEl = document.getElementById('portal-alert-feed');
    if (!feedEl || !portalDataset) return;
    const alerts = (portalDataset.alert_feed || []).filter(p => portalTierFilter === 'ALL' || p.tier === portalTierFilter);
    feedEl.innerHTML = alerts.slice(0, 24).map(p => {
        const tierCls = p.tier === 'Starter' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-purple-500/20 text-purple-300 border-purple-500/30';
        return `<div class="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
            <div class="min-w-0">
                <div class="font-black text-white truncate">${highlightEscape(p.name)} <span class="text-slate-400">(${highlightEscape(p.pos)})</span></div>
                <div class="text-[11px] text-slate-400 font-semibold truncate">${highlightEscape(p.origin)} &rarr; ${highlightEscape(p.destination)}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <span class="px-2 py-0.5 rounded border text-[10px] font-black uppercase ${tierCls}">${highlightEscape(p.tier)}</span>
                <span class="font-mono font-black text-[#4DFFBC]">${p.impact}</span>
            </div>
        </div>`;
    }).join('');
}

async function renderPortalView() {
    const container = document.getElementById('lab-portal-view');
    if (!container) return;

    if (!portalDataset) {
        container.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-500">Loading Transfer Portal talent &amp; usage matrix...</div>`;
        try {
            await ensurePortalLoaded();
        } catch (err) {
            container.innerHTML = renderEmptyState('Portal Data Unavailable', 'Run scripts/build_transfer_portal.py to generate data/portal_teams.json.', 'users');
            renderIcons();
            return;
        }
    }

    container.innerHTML = `
        <div class="space-y-4">
            <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div>
                        <h3 class="text-base sm:text-lg font-black text-slate-900">Conference-to-Conference Talent Flow (Sankey)</h3>
                        <p class="text-xs text-slate-500">${portalDataset.total_portal_entries} portal entries weighted by prior-season snap usage, recruiting rating, and positional scarcity.</p>
                    </div>
                </div>
                <div id="portal-sankey-container" class="overflow-x-auto"></div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div class="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h4 class="font-black text-sm text-slate-900">Net Portal WAR Leaderboard</h4>
                        <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                            <select onchange="setPortalConfFilter(this.value)" aria-label="Portal conference filter" class="px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-bold text-slate-800">
                                <option value="P4" ${portalConfFilter === 'P4' ? 'selected' : ''}>Power 4</option>
                                <option value="ALL" ${portalConfFilter === 'ALL' ? 'selected' : ''}>All FBS</option>
                                <option value="SEC" ${portalConfFilter === 'SEC' ? 'selected' : ''}>SEC</option>
                                <option value="Big Ten" ${portalConfFilter === 'Big Ten' ? 'selected' : ''}>Big Ten</option>
                                <option value="Big 12" ${portalConfFilter === 'Big 12' ? 'selected' : ''}>Big 12</option>
                                <option value="ACC" ${portalConfFilter === 'ACC' ? 'selected' : ''}>ACC</option>
                            </select>
                            <input type="search" oninput="portalSearchQuery=this.value; renderPortalLeaderboard();" placeholder="Filter school..." class="flex-1 sm:w-36 px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-semibold">
                        </div>
                    </div>
                    <div class="overflow-x-auto max-h-[460px] overflow-y-auto border border-slate-100 rounded-xl">
                        <table class="w-full text-left text-xs sm:text-sm">
                            <thead class="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500 sticky top-0">
                                <tr>
                                    <th class="p-2.5">#</th>
                                    <th class="p-2.5">Program</th>
                                    <th class="p-2.5">Conf</th>
                                    <th class="p-2.5 text-right">In</th>
                                    <th class="p-2.5 text-right">Out</th>
                                    <th class="p-2.5 text-right">Net WAR</th>
                                </tr>
                            </thead>
                            <tbody id="portal-war-tbody" class="divide-y divide-slate-100"></tbody>
                        </table>
                    </div>
                </div>

                <div class="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white shadow-xs flex flex-col">
                    <div class="flex items-center justify-between gap-2 mb-3">
                        <h4 class="font-black text-sm">Portal Watch Feed</h4>
                        <select onchange="setPortalTierFilter(this.value)" aria-label="Portal tier filter" class="px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-bold text-white">
                            <option value="ALL">All High-Impact</option>
                            <option value="Starter">Starters Only</option>
                            <option value="Rotational">Rotational Only</option>
                        </select>
                    </div>
                    <div id="portal-alert-feed" class="space-y-2 max-h-[460px] overflow-y-auto pr-1"></div>
                </div>
            </div>

            <div id="portal-team-churn-card"></div>
        </div>
    `;

    renderPortalSankey(portalDataset.sankey_links);
    renderPortalLeaderboard();
    renderPortalTeamChurnCard();
    renderPortalAlertFeed();
    renderIcons();
}
