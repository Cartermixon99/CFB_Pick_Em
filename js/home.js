// ==========================================
// REAL SPORTS STYLE DAILY HOMEPAGE & WATCH GUIDE HUB
// ==========================================

let homeEventsCache = new Map(); // dateStr -> { fetchedAt, events }
let homeLoadedEvents = [];
let homeLoading = false;
let homeError = '';
let homeFetchToken = 0;
let homeVisibilityListenerBound = false;

function getHomeTimeZone() {
    return (typeof getActiveWatchGuideTimeZone === 'function')
        ? getActiveWatchGuideTimeZone()
        : ((typeof Intl !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'America/New_York');
}

function getHomeTodayStr() {
    return (typeof formatDateInTimeZone === 'function')
        ? formatDateInTimeZone(new Date(), getHomeTimeZone())
        : new Date().toISOString().slice(0, 10);
}

function normalizeHomeEvent(event, leagueCfg) {
    if (!event || !Array.isArray(event.competitions) || !event.competitions[0]) return null;
    const comp = event.competitions[0];
    if (comp.status?.type?.name === 'STATUS_CANCELED') return null;
    const competitors = comp.competitors || [];
    if (competitors.length < 2) return null;

    const homeComp = competitors.find(c => c.homeAway === 'home') || competitors[0];
    const awayComp = competitors.find(c => c.homeAway === 'away') || competitors[1];

    const extractTeam = (c) => {
        const t = c?.team || {};
        const recArr = Array.isArray(c?.records) ? c.records : [];
        const recObj = recArr.find(r => r.type === 'total' || r.name === 'overall') || recArr[0];
        const rankRaw = c?.curatedRank?.current ?? c?.rank ?? t?.rank;
        const rankNum = parseInt(rankRaw, 10);
        const logo = t.logo || (Array.isArray(t.logos) && t.logos[0]?.href) || '';
        const name = t.displayName || t.shortDisplayName || t.location || t.name || 'TBD';
        const shortName = t.shortDisplayName || t.name || t.location || name;
        if (typeof teamLogos !== 'undefined' && logo && name && name !== 'TBD') {
            teamLogos[name] = logo;
            if (shortName) teamLogos[shortName] = logo;
        }
        return {
            id: t.id ? String(t.id) : '',
            name,
            shortName,
            abbr: t.abbreviation || '',
            logo,
            color: t.color ? `#${String(t.color).replace('#', '')}` : '',
            altColor: t.alternateColor ? `#${String(t.alternateColor).replace('#', '')}` : '',
            score: c?.score !== undefined && c?.score !== null ? String(c.score) : '',
            rank: Number.isInteger(rankNum) && rankNum >= 1 && rankNum <= 25 ? rankNum : null,
            record: recObj?.summary || '',
            winner: Boolean(c?.winner),
            linescores: Array.isArray(c?.linescores) ? c.linescores : [],
        };
    };

    const home = extractTeam(homeComp);
    const away = extractTeam(awayComp);
    if (home.name === 'TBD' && away.name === 'TBD') return null;

    const startMs = Date.parse(event.date || comp.date);
    if (!Number.isFinite(startMs)) return null;

    const statusState = comp.status?.type?.state || 'pre';
    const statusDetail = comp.status?.type?.shortDetail || comp.status?.type?.detail || '';
    const period = Number(comp.status?.period || 0);
    const clock = comp.status?.displayClock || '';
    const durationMin = leagueCfg.durationMin || 165;
    const baseEndMs = startMs + durationMin * 60000;
    const endMs = statusState === 'in' ? Math.max(baseEndMs, Date.now() + 30 * 60000) : baseEndMs;

    let channels = [];
    if (typeof normalizeBroadcastNames === 'function') {
        channels = normalizeBroadcastNames(comp, { home, away, league: leagueCfg.id });
    } else if (Array.isArray(comp.broadcasts)) {
        channels = comp.broadcasts.flatMap(b => b.names || []).filter(Boolean);
    }

    const oddsItem = Array.isArray(comp.odds) && comp.odds[0] ? comp.odds[0] : null;
    const spreadVal = oddsItem && oddsItem.spread !== undefined ? Number(oddsItem.spread) : null;
    const ouVal = oddsItem && oddsItem.overUnder !== undefined ? Number(oddsItem.overUnder) : null;

    const rawNotes = comp.notes || event.notes || [];
    const headline = Array.isArray(rawNotes) ? (rawNotes[0]?.headline || rawNotes[0]?.text || '') : '';
    const seasonType = Number(event.season?.type ?? comp.season?.type ?? 0);
    const playoffSearch = `${headline} ${event.name || ''} ${event.shortName || ''}`;
    const isCorePlayoff = /(playoff|cfp|national championship|wild card|divisional|conference championship|super bowl|nba finals|play-in|stanley cup|world series|alds|nlds|alcs|nlcs|ncaa.*tournament|march madness|sweet 16|elite eight|final four|college world series|super regional|\bregional\b)/i.test(playoffSearch);
    const isPlayoff = isCorePlayoff || seasonType === 3 || /\bbowl\b/i.test(playoffSearch);

    return {
        uid: `${leagueCfg.id}_${event.id}`,
        eventId: String(event.id),
        league: leagueCfg.id,
        leagueLabel: leagueCfg.name,
        startMs,
        endMs,
        durationMin,
        home,
        away,
        channels,
        statusState,
        statusDetail,
        period,
        clock,
        spread: Number.isFinite(spreadVal) ? spreadVal : null,
        overUnder: Number.isFinite(ouVal) ? ouVal : null,
        oddsDetails: oddsItem?.details || '',
        headline,
        venue: comp.venue?.fullName || '',
        isPlayoff,
        playoffTier: isCorePlayoff ? 2 : (isPlayoff ? 1 : 0),
        espnUrl: Array.isArray(event.links) ? (event.links.find(l => l.rel?.includes('summary'))?.href || event.links[0]?.href || '') : '',
    };
}

async function fetchHomeEventsForDate(dateStr, forceRefresh = false) {
    const tz = getHomeTimeZone();
    const targetDate = dateStr || getHomeTodayStr();
    const cached = homeEventsCache.get(targetDate);
    if (!forceRefresh && cached && (Date.now() - cached.fetchedAt) < 60000) {
        homeLoadedEvents = cached.events;
        renderHomeContentOnly();
        return cached.events;
    }

    const token = ++homeFetchToken;
    homeLoading = true;
    homeError = '';
    if (forceRefresh && homeLoadedEvents.length) {
        renderHomeHeaderStrip();
    } else {
        renderHomeContentOnly();
    }

    const yyyymmdd = targetDate.replace(/-/g, '');
    const leagues = (typeof LEAGUE_REGISTRY !== 'undefined') ? LEAGUE_REGISTRY : [];
    const { dayStartMs, dayEndMs } = (typeof getDayWindowBounds === 'function')
        ? getDayWindowBounds(targetDate, tz)
        : { dayStartMs: Date.parse(`${targetDate}T00:00:00`), dayEndMs: Date.parse(`${targetDate}T23:59:59`) + 1000 };

    const results = await Promise.all(leagues.map(async (cfg) => {
        try {
            const url = `https://site.api.espn.com/apis/site/v2/sports/${cfg.espnPath}/scoreboard?dates=${yyyymmdd}&${cfg.scoreboardQuery}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error(`${cfg.shortName} ${res.status}`);
            const data = await res.json();
            const list = (data.events || []).map(ev => normalizeHomeEvent(ev, cfg)).filter(Boolean);
            // Also populate dynamic league state cache if applicable
            if (typeof ensureDynamicLeagueState === 'function' && !cfg.hasLegacyEngine) {
                const st = ensureDynamicLeagueState(cfg.id);
                st.gamesByDate[yyyymmdd] = list;
                list.forEach(g => { st.gameLookup[`${g.away.shortName} @ ${g.home.shortName} (${yyyymmdd})`] = g; });
            }
            return { ok: true, id: cfg.id, list };
        } catch (err) {
            return { ok: false, id: cfg.id, err };
        }
    }));

    if (token !== homeFetchToken) return homeLoadedEvents;

    const dedup = new Map();
    const failed = [];
    let anyOk = false;
    results.forEach(r => {
        if (r.ok) {
            anyOk = true;
            r.list.forEach(ev => {
                if (ev.endMs > dayStartMs - 6 * 3600000 && ev.startMs < dayEndMs + 6 * 3600000) {
                    dedup.set(ev.uid, ev);
                }
            });
        } else {
            failed.push(r.id);
        }
    });

    const events = Array.from(dedup.values()).sort((a, b) => a.startMs - b.startMs);
    homeLoadedEvents = events;
    homeEventsCache.set(targetDate, { fetchedAt: Date.now(), events });
    homeLoading = false;
    if (!anyOk && failed.length) {
        homeError = 'Could not reach ESPN live scoreboards. Try refreshing in a moment.';
    } else if (failed.length) {
        homeError = `Delayed feed for: ${failed.join(', ')}`;
    }

    // Seed Watch Guide events cache for same date if empty (only those with channels)
    if (typeof watchGuideLoadedEvents !== 'undefined' && typeof watchGuideSelectedDate !== 'undefined') {
        if (watchGuideSelectedDate === targetDate || !watchGuideSelectedDate) {
            const tvEvents = events.filter(ev => Array.isArray(ev.channels) && ev.channels.length > 0);
            if (!watchGuideLoadedEvents.length && tvEvents.length) {
                watchGuideSelectedDate = targetDate;
                watchGuideLoadedEvents = tvEvents;
            }
        }
    }

    renderHomeContentOnly();
    startHomeAutoRefreshIfNeeded();
    return events;
}

function getUserLeaguePriority() {
    const fallback = ['CFB', 'NFL', 'CBB', 'NBA', 'NHL', 'CBASE', 'MLB'];
    const raw = (typeof watchGuidePrefs !== 'undefined' && Array.isArray(watchGuidePrefs.leaguePriority))
        ? watchGuidePrefs.leaguePriority
        : fallback;
    const out = raw.filter(id => fallback.includes(id));
    fallback.forEach(id => { if (!out.includes(id)) out.push(id); });
    return out;
}

function getHomeFavMeta(ev) {
    if (typeof getGameFavoriteMeta === 'function') {
        return getGameFavoriteMeta(ev);
    }
    return { isFav: false, homeFav: false, awayFav: false, bothFav: false };
}

function getFavoriteTeamNamesList() {
    const out = [];
    if (typeof watchGuidePrefs !== 'undefined' && watchGuidePrefs.favoriteTeams) {
        Object.values(watchGuidePrefs.favoriteTeams).forEach(arr => {
            if (Array.isArray(arr)) {
                arr.forEach(t => {
                    if (t?.name) out.push(t.name);
                    if (t?.shortName) out.push(t.shortName);
                });
            }
        });
    }
    return out;
}

function getLeaguePriorityIndex(leagueId) {
    const prio = getUserLeaguePriority();
    const idx = prio.indexOf(leagueId);
    return idx === -1 ? 99 : idx;
}

function sortEventsRealPriority(events) {
    const statusWeight = (st) => st === 'in' ? 0 : (st === 'pre' ? 1 : 2);
    return events.slice().sort((a, b) => {
        const fa = getHomeFavMeta(a).isFav ? 0 : 1;
        const fb = getHomeFavMeta(b).isFav ? 0 : 1;
        if (fa !== fb) return fa - fb;

        const sa = statusWeight(a.statusState);
        const sb = statusWeight(b.statusState);
        if (sa !== sb) return sa - sb;

        const pa = getLeaguePriorityIndex(a.league);
        const pb = getLeaguePriorityIndex(b.league);
        if (pa !== pb) return pa - pb;

        if (a.playoffTier !== b.playoffTier) return (b.playoffTier || 0) - (a.playoffTier || 0);
        const aRank = Math.min(a.home?.rank || 99, a.away?.rank || 99);
        const bRank = Math.min(b.home?.rank || 99, b.away?.rank || 99);
        if (aRank !== bRank) return aRank - bRank;

        return a.startMs - b.startMs;
    });
}

function changeHomeDate(deltaOrValue) {
    const tz = getHomeTimeZone();
    if (!homeSelectedDate) homeSelectedDate = getHomeTodayStr();
    if (deltaOrValue === 'refresh') {
        fetchHomeEventsForDate(homeSelectedDate, true);
        return;
    }
    if (deltaOrValue === 'today') {
        homeSelectedDate = getHomeTodayStr();
    } else if (typeof deltaOrValue === 'number') {
        homeSelectedDate = (typeof shiftDateString === 'function')
            ? shiftDateString(homeSelectedDate, deltaOrValue)
            : getHomeTodayStr();
    } else if (typeof deltaOrValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(deltaOrValue)) {
        homeSelectedDate = deltaOrValue;
    }
    renderHomeHeaderStrip();
    fetchHomeEventsForDate(homeSelectedDate, false);
}

function setHomeLeagueFilter(filterId) {
    homeLeagueFilter = filterId;
    renderHomeContentOnly();
}

function toggleHomeLeagueCollapse(leagueId) {
    homeCollapsedLeagues[leagueId] = !homeCollapsedLeagues[leagueId];
    renderHomeContentOnly();
}

function isHomeActivelyVisible() {
    const sec = document.getElementById('section-home');
    if (!sec || sec.classList.contains('hidden')) return false;
    if (typeof document !== 'undefined' && document.visibilityState && document.visibilityState !== 'visible') {
        return false;
    }
    return true;
}

function hasHomeLiveOrStartingGames() {
    const nowMs = Date.now();
    const isToday = (homeSelectedDate || getHomeTodayStr()) === getHomeTodayStr();
    return (homeLoadedEvents || []).some(e =>
        e.statusState === 'in' ||
        (isToday && e.statusState === 'pre' && Number.isFinite(e.startMs) && e.startMs <= nowMs + 60000)
    );
}

function refreshHomeLiveIfStale() {
    if (!isHomeActivelyVisible() || homeLoading) return;
    if (!hasHomeLiveOrStartingGames()) return;
    const targetDate = homeSelectedDate || getHomeTodayStr();
    const cached = homeEventsCache.get(targetDate);
    const ageMs = cached ? (Date.now() - cached.fetchedAt) : Infinity;
    if (ageMs >= 60000) {
        fetchHomeEventsForDate(targetDate, true);
    }
}

function startHomeAutoRefreshIfNeeded() {
    if (!homeVisibilityListenerBound && typeof document !== 'undefined') {
        homeVisibilityListenerBound = true;
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                refreshHomeLiveIfStale();
            }
        });
    }
    if (homeAutoRefreshTimer) return;
    homeAutoRefreshTimer = setInterval(() => {
        if (!isHomeActivelyVisible() || homeLoading) return;
        if (!hasHomeLiveOrStartingGames()) return;
        fetchHomeEventsForDate(homeSelectedDate || getHomeTodayStr(), true);
    }, 60000);
}

function openWatchGuideFromHome(subTab) {
    if (homeSelectedDate && typeof watchGuideSelectedDate !== 'undefined') {
        watchGuideSelectedDate = homeSelectedDate;
    }
    if (typeof setWatchGuideSubTab === 'function') setWatchGuideSubTab(subTab || 'grid', true);
    switchTab('watchguide');
}

function renderWatchGuideSpotlightHtml(events) {
    const tz = getHomeTimeZone();
    const prefs = (typeof watchGuidePrefs !== 'undefined') ? watchGuidePrefs : {};
    const tvEvents = events.filter(ev => {
        if (!Array.isArray(ev.channels) || !ev.channels.length) return false;
        if (typeof resolveEffectiveWatchGuideChannels === 'function') {
            return resolveEffectiveWatchGuideChannels(ev.channels, prefs).length > 0;
        }
        return true;
    });

    const nowMs = Date.now();
    const isToday = homeSelectedDate === getHomeTodayStr();

    // Rank Top 5 Games of the Day: Favorite teams, Live/close, Playoff/Top 25, League Priority, Televised
    const pool = tvEvents.length >= 5 ? tvEvents : events;
    const scoredGames = pool
        .map(ev => {
            const isFav = getHomeFavMeta(ev).isFav;
            const fav = isFav ? 120 : 0;
            const live = ev.statusState === 'in' ? 70 : (ev.statusState === 'pre' ? 30 : 0);
            const soon = (isToday && ev.statusState === 'pre' && ev.startMs - nowMs <= 4 * 3600000 && ev.startMs >= nowMs - 30 * 60000) ? 25 : 0;
            const prio = Math.max(0, 28 - getLeaguePriorityIndex(ev.league) * 4);
            const awayR = ev.away?.rank || 99;
            const homeR = ev.home?.rank || 99;
            const bothRanked = (awayR <= 25 && homeR <= 25) ? 32 : (Math.min(awayR, homeR) <= 25 ? 18 : 0);
            const playoffBonus = ev.isPlayoff ? 30 : 0;
            const hasTv = Array.isArray(ev.channels) && ev.channels.length > 0 ? 12 : 0;
            let closeBonus = 0;
            if (ev.statusState === 'in' || ev.statusState === 'post') {
                const aS = Number(ev.away?.score);
                const hS = Number(ev.home?.score);
                if (Number.isFinite(aS) && Number.isFinite(hS)) {
                    const diff = Math.abs(aS - hS);
                    if (diff <= 5) closeBonus = 18;
                    else if (diff <= 10) closeBonus = 8;
                }
            }
            const reasons = [];
            if (isFav) reasons.push('Favorite');
            if (ev.isPlayoff) reasons.push('Playoff');
            if (bothRanked >= 32) reasons.push('Ranked Matchup');
            else if (bothRanked > 0) reasons.push('Top 25');
            if (closeBonus >= 18 && ev.statusState === 'in') reasons.push('Close Game');
            return {
                ev,
                isFav,
                reason: reasons[0] || '',
                score: fav + live + soon + prio + bothRanked + playoffBonus + hasTv + closeBonus,
            };
        })
        .sort((a, b) => b.score - a.score || a.ev.startMs - b.ev.startMs);

    const top5 = scoredGames.slice(0, 5);

    // Build concise channel breakdown pills
    const channelCounts = {};
    tvEvents.filter(ev => ev.statusState !== 'post').forEach(ev => {
        const eff = (typeof resolveEffectiveWatchGuideChannels === 'function')
            ? resolveEffectiveWatchGuideChannels(ev.channels, prefs)
            : ev.channels;
        if (eff[0]) channelCounts[eff[0]] = (channelCounts[eff[0]] || 0) + 1;
    });
    const topChannels = Object.entries(channelCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

    const liveOnTv = tvEvents.filter(ev => ev.statusState === 'in').length;
    const totalFavs = (typeof WATCH_GUIDE_LEAGUES !== 'undefined')
        ? WATCH_GUIDE_LEAGUES.reduce((s, l) => s + (prefs.favoriteTeams?.[l.id]?.length || 0), 0)
        : 0;

    return `
        <section class="bg-gradient-to-br from-[#161422] via-[#121215] to-[#0f172a]/70 border border-white/[0.1] rounded-2xl p-4 sm:p-5 space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/35 text-[10px] font-black uppercase tracking-widest text-purple-300">
                            <i data-lucide="tv" class="w-3 h-3"></i> Watch Guide Spotlight
                        </span>
                        ${liveOnTv > 0 ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-black text-emerald-400"><span class="rs-live-dot"></span> ${liveOnTv} Live Now</span>` : ''}
                    </div>
                    <h2 class="text-base sm:text-lg font-black text-white tracking-tight mt-1.5">
                        ${isToday ? 'Top 5 Games of the Day' : `Top 5 Games • ${homeSelectedDate}`}
                    </h2>
                    <p class="text-xs text-slate-400 mt-0.5">
                        ${tvEvents.length} televised games across your channels${totalFavs ? ` • ranked for ${totalFavs} favorite team${totalFavs === 1 ? '' : 's'}` : ' • tap Favorites to personalize'}
                    </p>
                </div>

                <div class="flex items-center gap-1.5 flex-wrap shrink-0">
                    <button type="button" onclick="openWatchGuideFromHome('quad')" class="min-h-[40px] px-3 rounded-full bg-white text-black hover:bg-slate-200 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-colors">
                        <i data-lucide="grid-2x2" class="w-3.5 h-3.5"></i> Quad Box
                    </button>
                    <button type="button" onclick="openWatchGuideFromHome('grid')" class="min-h-[40px] px-3 rounded-full rs-chip font-bold text-xs flex items-center gap-1.5 cursor-pointer">
                        <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i> TV Grid
                    </button>
                    <button type="button" onclick="openWatchGuideFromHome('daily')" class="min-h-[40px] px-3 rounded-full rs-chip font-bold text-xs flex items-center gap-1.5 cursor-pointer">
                        <i data-lucide="sparkles" class="w-3.5 h-3.5 text-purple-400"></i> Daily Guide
                    </button>
                </div>
            </div>

            ${top5.length ? `
                <div class="space-y-2">
                    ${top5.map(({ ev, isFav, reason }, idx) => {
                        const rank = idx + 1;
                        const cfg = getLeagueConfig(ev.league);
                        const eff = (typeof resolveEffectiveWatchGuideChannels === 'function')
                            ? resolveEffectiveWatchGuideChannels(ev.channels || [], prefs)
                            : (ev.channels || []);
                        const channel = eff[0] || ev.channels?.[0] || '';
                        const isLive = ev.statusState === 'in';
                        const isFinal = ev.statusState === 'post';
                        const startText = ev.startMs
                            ? ((typeof formatTimeShortInZone === 'function') ? formatTimeShortInZone(ev.startMs, tz) : new Date(ev.startMs).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))
                            : '';
                        const statusText = isLive
                            ? formatPeriodLabel(cfg.sportType, ev.period, ev.clock, ev.statusDetail, 'in')
                            : (isFinal ? (ev.statusDetail || 'FINAL') : (startText || 'TBD'));
                        const hasScore = (isLive || isFinal) && ev.away?.score !== '' && ev.home?.score !== '';
                        const rankBadgeCls = rank === 1
                            ? 'bg-amber-400 text-black'
                            : rank === 2
                                ? 'bg-slate-200 text-black'
                                : rank === 3
                                    ? 'bg-amber-600/90 text-white'
                                    : 'bg-white/[0.08] text-slate-300';
                        const safeTitle = String(`${ev.away?.shortName || 'Away'} vs ${ev.home?.shortName || 'Home'}`).replace(/\\/g, '\\\\').replace(/'/g, '').replace(/"/g, '');

                        return `
                            <button type="button" onclick="openMultiSportGameModal('${highlightEscape(ev.league)}', '${highlightEscape(ev.eventId)}', '${highlightEscape(safeTitle)}')"
                                class="w-full rs-card px-3 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer ${isLive ? 'rs-card-live' : ''} ${isFav ? 'rs-card-fav' : ''}">
                                <div class="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                                    <span class="w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0 rs-score-num ${rankBadgeCls}">#${rank}</span>
                                    <div class="min-w-0 flex-1 space-y-1">
                                        <div class="flex items-center gap-1.5 flex-wrap text-[10px]">
                                            <span class="px-1.5 py-0.5 rounded font-black uppercase tracking-wider border ${cfg.badgeClass}">${highlightEscape(cfg.shortName)}</span>
                                            ${isLive ? '<span class="rs-live-dot"></span>' : ''}
                                            <span class="font-bold uppercase tracking-wider ${isLive ? 'text-emerald-400' : 'text-slate-400'}">${highlightEscape(statusText)}</span>
                                            ${reason ? `<span class="px-1.5 py-0.5 rounded bg-white/[0.06] text-[9px] font-bold text-amber-300">${highlightEscape(reason)}</span>` : ''}
                                        </div>
                                        <div class="flex items-center gap-2 min-w-0 text-xs sm:text-sm font-extrabold text-white">
                                            <span class="flex items-center gap-1.5 min-w-0 truncate">
                                                ${ev.away?.logo ? `<img src="${highlightEscape(ev.away.logo)}" alt="" class="w-4 h-4 object-contain shrink-0">` : ''}
                                                <span class="truncate">${ev.away?.rank ? `<span class="text-amber-400 text-[11px] mr-0.5">#${ev.away.rank}</span>` : ''}${highlightEscape(ev.away?.shortName || 'Away')}</span>
                                            </span>
                                            <span class="text-slate-500 font-bold text-[11px] shrink-0">@</span>
                                            <span class="flex items-center gap-1.5 min-w-0 truncate">
                                                ${ev.home?.logo ? `<img src="${highlightEscape(ev.home.logo)}" alt="" class="w-4 h-4 object-contain shrink-0">` : ''}
                                                <span class="truncate">${ev.home?.rank ? `<span class="text-amber-400 text-[11px] mr-0.5">#${ev.home.rank}</span>` : ''}${highlightEscape(ev.home?.shortName || 'Home')}</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div class="flex items-center gap-2 shrink-0">
                                    ${hasScore ? `<span class="rs-score-num text-sm sm:text-base font-black text-white">${highlightEscape(ev.away.score)}–${highlightEscape(ev.home.score)}</span>` : ''}
                                    ${channel ? `<span class="px-2 py-1 rounded-md bg-white/[0.07] border border-white/[0.08] text-[10px] font-bold text-slate-200 whitespace-nowrap">${highlightEscape(channel)}</span>` : ''}
                                </div>
                            </button>
                        `;
                    }).join('')}
                </div>
            ` : `
                <div class="rounded-xl bg-black/40 border border-white/[0.06] px-4 py-5 text-center">
                    <p class="text-xs font-bold text-slate-300">No games scheduled for this date.</p>
                    <p class="text-[11px] text-slate-500 mt-0.5">Open the TV Grid to browse all channels or jump to tomorrow's schedule.</p>
                </div>
            `}

            ${topChannels.length ? `
                <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0 mr-1">Active Channels:</span>
                    ${topChannels.map(([ch, cnt]) => `
                        <button type="button" onclick="openWatchGuideFromHome('grid')" class="px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[10px] font-bold text-slate-200 whitespace-nowrap cursor-pointer shrink-0">
                            ${highlightEscape(ch)} <span class="text-slate-500 ml-0.5">${cnt}</span>
                        </button>
                    `).join('')}
                    <button type="button" onclick="openWatchGuidePrefs()" class="px-2.5 py-1 rounded-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[10px] font-bold text-amber-300 whitespace-nowrap cursor-pointer shrink-0 flex items-center gap-1">
                        <i data-lucide="sliders-horizontal" class="w-3 h-3"></i> Edit Channels &amp; Priority
                    </button>
                </div>
            ` : ''}
        </section>
    `;
}

function renderHomeHeaderStrip() {
    const el = document.getElementById('home-date-strip-host');
    if (!el) return;
    el.innerHTML = renderRealDateStrip(homeSelectedDate, 'changeHomeDate', { loading: homeLoading });
    renderIcons();
}

function renderHomeView(skipFetchIfLoaded = false) {
    if (typeof ensureWatchGuideUserSync === 'function') ensureWatchGuideUserSync();
    const root = document.getElementById('section-home');
    if (!root) return;

    if (!homeSelectedDate) {
        homeSelectedDate = getHomeTodayStr();
    }

    const displayName = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : '';
    const datePretty = (() => {
        try {
            const [y, m, d] = homeSelectedDate.split('-').map(Number);
            const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
            return dt.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });
        } catch (e) {
            return homeSelectedDate;
        }
    })();

    root.innerHTML = `
        <div class="space-y-5">
            <!-- Real Sports Style Compact Top Greeting & Actions -->
            <div class="flex items-start sm:items-center justify-between gap-3 flex-wrap">
                <div>
                    <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">${highlightEscape(datePretty)}</p>
                    <h1 class="text-xl sm:text-2xl font-black tracking-tight text-white">
                        ${displayName ? `Welcome back, ${highlightEscape(displayName)}` : 'Live Scores &amp; Watch Guide'}
                    </h1>
                </div>
                <div class="flex items-center gap-2">
                    <button type="button" onclick="openWatchGuidePrefs()" class="min-h-[40px] px-3 rounded-full rs-chip text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                        <i data-lucide="star" class="w-3.5 h-3.5 text-amber-400"></i>
                        <span>Teams &amp; Priority</span>
                    </button>
                </div>
            </div>

            <!-- Date Picker Strip -->
            <div id="home-date-strip-host">
                ${renderRealDateStrip(homeSelectedDate, 'changeHomeDate', { loading: homeLoading })}
            </div>

            <!-- Dynamic Feed Content -->
            <div id="home-feed-body" class="space-y-5"></div>
        </div>
    `;

    const cached = homeEventsCache.get(homeSelectedDate);
    const isStale = !cached || (Date.now() - cached.fetchedAt) >= 60000;
    if (skipFetchIfLoaded && homeLoadedEvents.length) {
        renderHomeContentOnly();
    } else if ((!homeLoadedEvents.length || (isStale && hasHomeLiveOrStartingGames())) && !homeLoading) {
        fetchHomeEventsForDate(homeSelectedDate, false);
    } else {
        renderHomeContentOnly();
    }
    startHomeAutoRefreshIfNeeded();
    renderIcons();
}

function renderHomeContentOnly() {
    const body = document.getElementById('home-feed-body');
    if (!body) return;
    renderHomeHeaderStrip();

    const prio = getUserLeaguePriority();
    const favNames = getFavoriteTeamNamesList();
    const events = homeLoadedEvents || [];

    const liveTotal = events.filter(e => e.statusState === 'in').length;
    const countByLeague = {};
    const liveByLeague = {};
    events.forEach(e => {
        countByLeague[e.league] = (countByLeague[e.league] || 0) + 1;
        if (e.statusState === 'in') liveByLeague[e.league] = (liveByLeague[e.league] || 0) + 1;
    });

    // League Filter Pills (ordered by user priority)
    const filterPills = [
        { id: 'FOR_YOU', label: 'For You', icon: 'sparkles' },
        { id: 'LIVE', label: `Live${liveTotal ? ` (${liveTotal})` : ''}`, isLive: liveTotal > 0 },
        { id: 'ALL', label: `All (${events.length})` },
        ...prio.map(id => {
            const cfg = getLeagueConfig(id);
            const cnt = countByLeague[id] || 0;
            const lv = liveByLeague[id] || 0;
            return { id, label: `${cfg.shortName}${cnt ? ` · ${cnt}` : ''}`, liveCount: lv };
        }),
    ];

    const filterBarHtml = `
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            ${filterPills.map(p => {
                const active = homeLeagueFilter === p.id;
                return `
                    <button type="button" onclick="setHomeLeagueFilter('${p.id}')"
                        class="min-h-[38px] px-3 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 ${active ? 'rs-chip-active' : 'rs-chip'}">
                        ${p.isLive || p.liveCount ? '<span class="rs-live-dot"></span>' : ''}
                        ${p.icon ? `<i data-lucide="${p.icon}" class="w-3.5 h-3.5 ${active ? 'text-purple-600' : 'text-purple-400'}"></i>` : ''}
                        <span>${highlightEscape(p.label)}</span>
                    </button>
                `;
            }).join('')}
        </div>
    `;

    const errorHtml = homeError ? `
        <div class="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2 text-xs font-semibold text-amber-200 flex items-center gap-2">
            <i data-lucide="alert-circle" class="w-4 h-4 text-amber-400 shrink-0"></i>
            <span>${highlightEscape(homeError)}</span>
        </div>
    ` : '';

    if (homeLoading && !events.length) {
        body.innerHTML = `
            ${filterBarHtml}
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                ${Array.from({ length: 6 }).map(() => `
                    <div class="rs-card p-3.5 animate-pulse space-y-3 h-[112px]">
                        <div class="flex justify-between"><div class="h-2.5 w-20 bg-white/10 rounded"></div><div class="h-2.5 w-12 bg-white/10 rounded"></div></div>
                        <div class="flex justify-between items-center"><div class="h-4 w-32 bg-white/10 rounded"></div><div class="h-5 w-8 bg-white/10 rounded"></div></div>
                        <div class="flex justify-between items-center"><div class="h-4 w-28 bg-white/10 rounded"></div><div class="h-5 w-8 bg-white/10 rounded"></div></div>
                    </div>
                `).join('')}
            </div>
        `;
        renderIcons();
        return;
    }

    // Apply active filter
    let filtered = events;
    if (homeLeagueFilter === 'LIVE') {
        filtered = events.filter(e => e.statusState === 'in');
    } else if (homeLeagueFilter !== 'FOR_YOU' && homeLeagueFilter !== 'ALL') {
        filtered = events.filter(e => e.league === homeLeagueFilter);
    }

    const prioritized = sortEventsRealPriority(filtered);
    const favGames = prioritized.filter(e => getHomeFavMeta(e).isFav);
    const liveGames = prioritized.filter(e => e.statusState === 'in' && !getHomeFavMeta(e).isFav);

    // Section A: Favorites & Live Highlights (shown on FOR_YOU and ALL)
    let highlightsHtml = '';
    if (homeLeagueFilter === 'FOR_YOU' || homeLeagueFilter === 'ALL') {
        const topRailGames = [...favGames, ...liveGames].slice(0, 12);
        if (topRailGames.length) {
            const label = favGames.length && liveGames.length
                ? 'Your Teams &amp; Live Now'
                : favGames.length
                    ? 'Your Favorite Teams'
                    : 'Live Right Now';
            highlightsHtml = `
                <section class="space-y-2.5">
                    <div class="flex items-center justify-between">
                        <h2 class="text-xs font-black uppercase tracking-[0.18em] text-slate-300 flex items-center gap-2">
                            ${liveGames.length ? '<span class="rs-live-dot"></span>' : '<i data-lucide="star" class="w-3.5 h-3.5 text-amber-400"></i>'}
                            <span>${label}</span>
                        </h2>
                        <span class="text-[11px] font-bold text-slate-500">${topRailGames.length} featured</span>
                    </div>
                    <div class="rs-rail sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible">
                        ${topRailGames.map(ev => renderRealScoreCard(ev, {
                            isFavorite: getHomeFavMeta(ev).isFav,
                            favTeams: favNames,
                            showLeaguePill: true,
                        })).join('')}
                    </div>
                </section>
            `;
        }
    }

    // Section B: Watch Guide Spotlight (always focal point on FOR_YOU, ALL, or active league)
    const watchGuideHtml = homeLeagueFilter === 'LIVE' ? '' : renderWatchGuideSpotlightHtml(filtered.length ? filtered : events);

    // Section C: Grouped Scoreboards by User's Priority League Order
    const leaguesToShow = (homeLeagueFilter !== 'FOR_YOU' && homeLeagueFilter !== 'ALL' && homeLeagueFilter !== 'LIVE')
        ? [homeLeagueFilter]
        : prio;

    let leaguesSectionsHtml = '';
    leaguesToShow.forEach(leagueId => {
        const leagueEvents = sortEventsRealPriority(filtered.filter(e => e.league === leagueId));
        if (!leagueEvents.length) return;
        const cfg = getLeagueConfig(leagueId);
        const lvCount = leagueEvents.filter(e => e.statusState === 'in').length;
        const collapsed = Boolean(homeCollapsedLeagues[leagueId]);

        leaguesSectionsHtml += `
            <section class="space-y-2.5">
                <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-white/[0.08]">
                    <button type="button" onclick="toggleHomeLeagueCollapse('${leagueId}')" class="flex items-center gap-2 text-left cursor-pointer group min-w-0">
                        <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${cfg.badgeClass}">${highlightEscape(cfg.shortName)}</span>
                        <h3 class="text-sm sm:text-base font-black text-white tracking-tight truncate">${highlightEscape(cfg.name)}</h3>
                        <span class="text-xs font-bold text-slate-500">${leagueEvents.length}</span>
                        ${lvCount ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-black"><span class="rs-live-dot"></span>${lvCount}</span>` : ''}
                        <i data-lucide="${collapsed ? 'chevron-right' : 'chevron-down'}" class="w-4 h-4 text-slate-500 group-hover:text-white transition-colors"></i>
                    </button>
                    ${cfg.hasPickemHub ? `
                        <button type="button" onclick="switchTab('league', { sport: '${leagueId}', sub: 'picks' })" class="text-[11px] font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 whitespace-nowrap cursor-pointer shrink-0">
                            <span>Open ${highlightEscape(cfg.shortName)}</span>
                            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                        </button>
                    ` : ''}
                </div>
                ${!collapsed ? `
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        ${leagueEvents.map(ev => renderRealScoreCard(ev, {
                            isFavorite: getHomeFavMeta(ev).isFav,
                            favTeams: favNames,
                            showLeaguePill: false,
                        })).join('')}
                    </div>
                ` : ''}
            </section>
        `;
    });

    if (!leaguesSectionsHtml) {
        leaguesSectionsHtml = renderRealEmptyState(
            homeLeagueFilter === 'LIVE' ? 'No Live Games Right Now' : 'Quiet Slate on This Date',
            homeLeagueFilter === 'LIVE'
                ? 'Switch to For You or All to check upcoming tip-offs, kickoffs, and first pitches.'
                : 'Try switching dates or jumping into one of the Leagues to make picks, check leaderboards, or explore The Lab.',
            homeLeagueFilter === 'LIVE' ? 'radio' : 'calendar',
            `<div class="flex items-center gap-2 flex-wrap justify-center">
                <button type="button" onclick="setHomeLeagueFilter('FOR_YOU')" class="min-h-[40px] px-4 rounded-full bg-white text-black font-bold text-xs cursor-pointer">Show All Games</button>
                <button type="button" onclick="switchTab('thelab')" class="min-h-[40px] px-4 rounded-full rs-chip font-bold text-xs cursor-pointer">Explore The Lab</button>
            </div>`
        );
    }

    // Section D: Quick League Pick'em Pulse
    const pickemLeagues = (typeof getPickemLeagues === 'function') ? getPickemLeagues() : [];
    const orderedPickem = pickemLeagues.slice().sort((a, b) => getLeaguePriorityIndex(a.id) - getLeaguePriorityIndex(b.id));
    const pulseHtml = `
        <section class="space-y-2.5 pt-2">
            <div class="flex items-center justify-between">
                <h2 class="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Leagues</h2>
                <span class="text-[11px] font-semibold text-slate-500">Ordered by your league priority</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                ${orderedPickem.map(cfg => {
                    const cnt = countByLeague[cfg.id] || 0;
                    const lv = liveByLeague[cfg.id] || 0;
                    return `
                        <button type="button" onclick="switchTab('league', { sport: '${cfg.id}', sub: 'picks' })"
                            class="rs-card p-3 text-left flex flex-col gap-1.5 cursor-pointer">
                            <div class="flex items-center justify-between">
                                <span class="text-sm font-black text-white">${highlightEscape(cfg.shortName)}</span>
                                ${lv ? `<span class="rs-live-dot"></span>` : renderLeagueIcon(cfg.id, 'w-3.5 h-3.5 text-slate-400')}
                            </div>
                            <div class="text-[10px] font-semibold text-slate-400 truncate">${cnt ? `${cnt} game${cnt === 1 ? '' : 's'} today` : 'Open'}</div>
                        </button>
                    `;
                }).join('')}
            </div>
        </section>
    `;

    body.innerHTML = `
        ${filterBarHtml}
        ${errorHtml}
        ${highlightsHtml}
        ${watchGuideHtml}
        ${leaguesSectionsHtml}
        ${pulseHtml}
    `;
    renderIcons();
}
