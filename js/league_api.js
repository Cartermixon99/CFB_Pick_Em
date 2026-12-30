// ==========================================
// MULTI-LEAGUE ESPN API & FIREBASE SYNC ENGINE
// Handles CBB, CBASE, NBA, NHL (& NFL Power Rankings)
// ==========================================

function getDynamicStorageKey(leagueId, suffix) {
    const user = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : 'guest';
    return `pickem_v2_${leagueId}_${suffix}_${user}`;
}

function loadDynamicLeagueLocal(leagueId) {
    const st = ensureDynamicLeagueState(leagueId);
    try {
        const p = localStorage.getItem(getDynamicStorageKey(leagueId, 'picks'));
        if (p) st.picks = JSON.parse(p) || {};
        const b = localStorage.getItem(getDynamicStorageKey(leagueId, 'bonus'));
        if (b) st.bonusBets = JSON.parse(b) || {};
        const pl = localStorage.getItem(getDynamicStorageKey(leagueId, 'playoffs'));
        if (pl) st.playoffPicks = JSON.parse(pl) || {};
        const fu = localStorage.getItem(getDynamicStorageKey(leagueId, 'futures'));
        if (fu) st.futuresPicks = JSON.parse(fu) || {};
    } catch (e) {}
    return st;
}

function saveDynamicLeagueLocal(leagueId) {
    const st = ensureDynamicLeagueState(leagueId);
    try {
        localStorage.setItem(getDynamicStorageKey(leagueId, 'picks'), JSON.stringify(st.picks));
        localStorage.setItem(getDynamicStorageKey(leagueId, 'bonus'), JSON.stringify(st.bonusBets));
        localStorage.setItem(getDynamicStorageKey(leagueId, 'playoffs'), JSON.stringify(st.playoffPicks));
        localStorage.setItem(getDynamicStorageKey(leagueId, 'futures'), JSON.stringify(st.futuresPicks));
    } catch (e) {}
}

function syncDynamicLeagueToFirebase(leagueId, toastMsg = '') {
    saveDynamicLeagueLocal(leagueId);
    if (!currentUser || typeof db === 'undefined') {
        if (toastMsg && typeof showSaveToast === 'function') showSaveToast(toastMsg);
        return;
    }
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    db.ref(`${cfg.firebaseLeaderboardPath}/${currentUser}`).update({
        username: currentUser,
        picks: st.picks || {},
        bonusBets: st.bonusBets || {},
        playoffPicks: st.playoffPicks || {},
        futuresPicks: st.futuresPicks || {},
        timestamp: new Date().toISOString(),
    }).then(() => {
        if (toastMsg && typeof showSaveToast === 'function') showSaveToast(toastMsg);
    }).catch(() => {});
}

function initDynamicLeagueSync(leagueId) {
    const cfg = getLeagueConfig(leagueId);
    const st = loadDynamicLeagueLocal(leagueId);
    if (st.listenersAttached || typeof db === 'undefined') return;
    st.listenersAttached = true;

    if (!cfg.hasLegacyEngine) {
        db.ref(cfg.firebaseLeaderboardPath).on('value', (snap) => {
            const list = [];
            snap.forEach(child => {
                const v = child.val();
                if (v) list.push(v);
            });
            st.leaderboardData = list;
            if (currentUser) {
                const mine = list.find(u => u.username === currentUser);
                if (mine) {
                    if (mine.picks && Object.keys(mine.picks).length) st.picks = { ...st.picks, ...mine.picks };
                    if (mine.bonusBets && Object.keys(mine.bonusBets).length) st.bonusBets = { ...st.bonusBets, ...mine.bonusBets };
                    if (mine.playoffPicks && Object.keys(mine.playoffPicks).length) st.playoffPicks = { ...st.playoffPicks, ...mine.playoffPicks };
                    if (mine.futuresPicks && Object.keys(mine.futuresPicks).length) st.futuresPicks = { ...st.futuresPicks, ...mine.futuresPicks };
                    saveDynamicLeagueLocal(leagueId);
                }
            }
            const dynSec = document.getElementById('section-dynamic-league');
            if (currentSport === leagueId && dynSec && !dynSec.classList.contains('hidden') && typeof renderDynamicLeagueContent === 'function') {
                renderDynamicLeagueContent(leagueId);
            }
        }, () => {});
    }

    if (cfg.hasTop25 && cfg.firebaseTop25Path && cfg.id !== 'CFB') {
        db.ref(cfg.firebaseTop25Path).on('value', (snap) => {
            st.rankingsSubmissions = snap.val() || {};
            const dynSec = document.getElementById('section-dynamic-league');
            if (currentSport === leagueId && activeLeagueSubTab === 'rankings' && dynSec && !dynSec.classList.contains('hidden') && typeof renderDynamicRankingsView === 'function') {
                renderDynamicRankingsView(leagueId);
            }
        }, () => {});
    }
}

function initAllDynamicLeagueSync() {
    getPickemLeagues().forEach(cfg => {
        if (!cfg.hasLegacyEngine || cfg.id === 'NFL') {
            const st = ensureDynamicLeagueState(cfg.id);
            st.listenersAttached = false;
            initDynamicLeagueSync(cfg.id);
        }
    });
}

function buildDynamicGameKey(leagueId, game) {
    const dateToken = game.dateStrKey || (game.startMs ? new Date(game.startMs).toISOString().slice(0, 10).replace(/-/g, '') : '');
    return `${leagueId}_${game.eventId || `${game.away.abbr}_${game.home.abbr}_${dateToken}`}`;
}

async function fetchLeagueSlateByDate(leagueId, dateStr, forceRefresh = false) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    const cleanDate = String(dateStr || '').replace(/-/g, '');
    if (!forceRefresh && Array.isArray(st.gamesByDate[cleanDate]) && st.gamesByDate[cleanDate].length) {
        return st.gamesByDate[cleanDate];
    }

    st.loading = true;
    st.error = '';
    try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/${cfg.espnPath}/scoreboard?dates=${cleanDate}&${cfg.scoreboardQuery}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`${cfg.shortName} scoreboard HTTP ${res.status}`);
        const data = await res.json();
        const games = (data.events || []).map(ev => {
            const norm = (typeof normalizeHomeEvent === 'function') ? normalizeHomeEvent(ev, cfg) : null;
            if (!norm) return null;
            const gKey = buildDynamicGameKey(leagueId, { ...norm, dateStrKey: cleanDate });
            const comp = ev.competitions?.[0];
            const oddsItem = Array.isArray(comp?.odds) && comp.odds[0] ? comp.odds[0] : null;
            const homeMl = oddsItem?.homeTeamOdds?.moneyLine ?? null;
            const awayMl = oddsItem?.awayTeamOdds?.moneyLine ?? null;
            const homeSp = oddsItem?.homeTeamOdds?.current?.pointSpread?.alternateDisplayValue ?? oddsItem?.spread ?? null;
            const awaySp = oddsItem?.awayTeamOdds?.current?.pointSpread?.alternateDisplayValue ?? (homeSp !== null && Number.isFinite(Number(homeSp)) ? -Number(homeSp) : null);

            const gameObj = {
                ...norm,
                gameKey: gKey,
                dateKey: cleanDate,
                dateStr: String(dateStr || '').includes('-') ? dateStr : `${cleanDate.slice(0, 4)}-${cleanDate.slice(4, 6)}-${cleanDate.slice(6, 8)}`,
                weekKey: getIsoWeekKey(dateStr),
                mlHomeNum: homeMl !== null && Number.isFinite(Number(homeMl)) ? Number(homeMl) : null,
                mlAwayNum: awayMl !== null && Number.isFinite(Number(awayMl)) ? Number(awayMl) : null,
                mlHome: homeMl !== null && Number.isFinite(Number(homeMl)) ? `${Number(homeMl) > 0 ? '+' : ''}${Number(homeMl)}` : '',
                mlAway: awayMl !== null && Number.isFinite(Number(awayMl)) ? `${Number(awayMl) > 0 ? '+' : ''}${Number(awayMl)}` : '',
                spreadHome: homeSp !== null && Number.isFinite(Number(homeSp)) ? Number(homeSp) : null,
                spreadAway: awaySp !== null && Number.isFinite(Number(awaySp)) ? Number(awaySp) : null,
                isCompleted: norm.statusState === 'post',
                winner: norm.statusState === 'post'
                    ? (norm.home.winner ? norm.home.shortName : (norm.away.winner ? norm.away.shortName : (Number(norm.home.score) > Number(norm.away.score) ? norm.home.shortName : (Number(norm.away.score) > Number(norm.home.score) ? norm.away.shortName : null))))
                    : null,
                homeScore: norm.home.score,
                awayScore: norm.away.score,
            };
            st.gameLookup[gKey] = gameObj;
            return gameObj;
        }).filter(Boolean).sort((a, b) => {
            const w = s => s === 'in' ? 0 : s === 'pre' ? 1 : 2;
            return w(a.statusState) - w(b.statusState) || a.startMs - b.startMs;
        });

        st.gamesByDate[cleanDate] = games;
        st.loading = false;
        return games;
    } catch (err) {
        st.loading = false;
        st.error = err?.message || `Unable to load ${cfg.shortName} games.`;
        return [];
    }
}

async function fetchLeagueRankings(leagueId) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    if (st.rankings && st.rankings.length) return st.rankings;
    try {
        const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${cfg.espnPath}/rankings`);
        if (!res.ok) return [];
        const data = await res.json();
        const poll = (data.rankings || []).find(r => /ap top 25|top 25|power/i.test(r.name || '')) || data.rankings?.[0];
        if (!poll || !Array.isArray(poll.ranks)) return [];
        st.rankings = poll.ranks.map(item => ({
            rank: item.current,
            team: item.team?.displayName || item.team?.shortDisplayName || item.team?.location || '',
            shortName: item.team?.shortDisplayName || item.team?.name || item.team?.location || '',
            logo: item.team?.logos?.[0]?.href || item.team?.logo || '',
            record: item.recordSummary || '',
            trend: item.trend || '',
        })).filter(x => x.team);
        return st.rankings;
    } catch (e) {
        return [];
    }
}

async function fetchLeaguePostseasonGames(leagueId) {
    const cfg = getLeagueConfig(leagueId);
    const st = ensureDynamicLeagueState(leagueId);
    if (st.postseasonGames && st.postseasonGames.length) return st.postseasonGames;
    try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/${cfg.espnPath}/scoreboard?seasontype=3&limit=100`;
        const res = await fetch(url);
        if (!res.ok) return [];
        const data = await res.json();
        const list = (data.events || []).map(ev => normalizeHomeEvent(ev, cfg)).filter(Boolean);
        st.postseasonGames = list;
        return list;
    } catch (e) {
        return [];
    }
}
