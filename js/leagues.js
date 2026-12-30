// ==========================================
// MULTI-LEAGUE REGISTRY & SPORT-AGNOSTIC HELPERS
// ==========================================

const LEAGUE_REGISTRY = [
    {
        id: 'CFB',
        name: 'College Football',
        shortName: 'CFB',
        sportType: 'football',
        emoji: '🏈',
        icon: 'trophy',
        accentColor: '#F59E0B',
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        espnPath: 'football/college-football',
        scoreboardQuery: 'groups=80&limit=250',
        teamsQuery: 'groups=80&limit=250',
        mode: 'weekly',
        hasPickemHub: true,
        hasLegacyEngine: true,
        hasTop25: true,
        rankingTitle: 'Top 25',
        rankingSize: 25,
        playoffFormat: 'cfp12',
        playoffLabel: 'CFP 12-Team',
        seasonLabel: '2026 Season',
        durationMin: 210,
        firebaseLeaderboardPath: 'leaderboard',
        firebaseTop25Path: 'top25/CFB',
        isCollege: true,
    },
    {
        id: 'NFL',
        name: 'NFL',
        shortName: 'NFL',
        sportType: 'football',
        emoji: '🏈',
        icon: 'shield',
        accentColor: '#3B82F6',
        badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
        espnPath: 'football/nfl',
        scoreboardQuery: 'limit=50',
        teamsQuery: 'limit=50',
        mode: 'weekly',
        hasPickemHub: true,
        hasLegacyEngine: true,
        hasTop25: true,
        rankingTitle: 'Power Rankings',
        rankingSize: 16,
        playoffFormat: 'nfl14',
        playoffLabel: 'NFL Playoffs',
        seasonLabel: '2026 Season',
        durationMin: 195,
        firebaseLeaderboardPath: 'nfl_leaderboard',
        firebaseTop25Path: 'league_data/NFL/rankings',
        isCollege: false,
    },
    {
        id: 'CBB',
        name: 'College Basketball',
        shortName: 'CBB',
        sportType: 'basketball',
        emoji: '🏀',
        icon: 'circle-dot',
        accentColor: '#F97316',
        badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
        espnPath: 'basketball/mens-college-basketball',
        scoreboardQuery: 'groups=50&limit=400',
        teamsQuery: 'groups=50&limit=500',
        mode: 'daily',
        hasPickemHub: true,
        hasLegacyEngine: false,
        hasTop25: true,
        rankingTitle: 'Top 25',
        rankingSize: 25,
        playoffFormat: 'cbb68',
        playoffLabel: 'March Madness',
        seasonLabel: '2026-27 Season',
        durationMin: 135,
        firebaseLeaderboardPath: 'league_data/CBB/leaderboard',
        firebaseTop25Path: 'league_data/CBB/top25',
        isCollege: true,
    },
    {
        id: 'CBASE',
        name: 'College Baseball',
        shortName: 'CBASE',
        sportType: 'baseball',
        emoji: '⚾',
        icon: 'diamond',
        accentColor: '#A855F7',
        badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
        espnPath: 'baseball/college-baseball',
        scoreboardQuery: 'limit=300',
        teamsQuery: 'limit=400',
        mode: 'daily',
        hasPickemHub: true,
        hasLegacyEngine: false,
        hasTop25: true,
        rankingTitle: 'Top 25',
        rankingSize: 25,
        playoffFormat: 'cws8',
        playoffLabel: 'Road to Omaha',
        seasonLabel: '2026-27 Season',
        durationMin: 180,
        firebaseLeaderboardPath: 'league_data/CBASE/leaderboard',
        firebaseTop25Path: 'league_data/CBASE/top25',
        isCollege: true,
    },
    {
        id: 'NBA',
        name: 'NBA',
        shortName: 'NBA',
        sportType: 'basketball',
        emoji: '🏀',
        icon: 'flame',
        accentColor: '#F43F5E',
        badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
        espnPath: 'basketball/nba',
        scoreboardQuery: 'limit=50',
        teamsQuery: 'limit=50',
        mode: 'daily',
        hasPickemHub: true,
        hasLegacyEngine: false,
        hasTop25: true,
        rankingTitle: 'Power Rankings',
        rankingSize: 16,
        playoffFormat: 'nba16',
        playoffLabel: 'NBA Playoffs',
        seasonLabel: '2026-27 Season',
        durationMin: 150,
        firebaseLeaderboardPath: 'league_data/NBA/leaderboard',
        firebaseTop25Path: 'league_data/NBA/top25',
        isCollege: false,
    },
    {
        id: 'NHL',
        name: 'NHL',
        shortName: 'NHL',
        sportType: 'hockey',
        emoji: '🏒',
        icon: 'snowflake',
        accentColor: '#06B6D4',
        badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
        espnPath: 'hockey/nhl',
        scoreboardQuery: 'limit=50',
        teamsQuery: 'limit=50',
        mode: 'daily',
        hasPickemHub: true,
        hasLegacyEngine: false,
        hasTop25: true,
        rankingTitle: 'Power Rankings',
        rankingSize: 16,
        playoffFormat: 'nhl16',
        playoffLabel: 'Stanley Cup',
        seasonLabel: '2026-27 Season',
        durationMin: 150,
        firebaseLeaderboardPath: 'league_data/NHL/leaderboard',
        firebaseTop25Path: 'league_data/NHL/top25',
        isCollege: false,
    },
    {
        id: 'MLB',
        name: 'MLB',
        shortName: 'MLB',
        sportType: 'baseball',
        emoji: '⚾',
        icon: 'circle',
        accentColor: '#10B981',
        badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        espnPath: 'baseball/mlb',
        scoreboardQuery: 'limit=50',
        teamsQuery: 'limit=50',
        mode: 'daily',
        hasPickemHub: false,
        hasLegacyEngine: false,
        hasTop25: false,
        rankingTitle: 'Power Rankings',
        rankingSize: 16,
        playoffFormat: 'mlb12',
        playoffLabel: 'MLB Postseason',
        seasonLabel: '2026 Season',
        durationMin: 165,
        firebaseLeaderboardPath: 'league_data/MLB/leaderboard',
        firebaseTop25Path: 'league_data/MLB/top25',
        isCollege: false,
    },
];

const LEAGUE_REGISTRY_MAP = Object.fromEntries(LEAGUE_REGISTRY.map(l => [l.id, l]));

function getLeagueConfig(leagueId) {
    return LEAGUE_REGISTRY_MAP[String(leagueId || '').toUpperCase()] || LEAGUE_REGISTRY_MAP.CFB;
}

function renderLeagueIcon(leagueId, className = 'w-3.5 h-3.5') {
    const id = String(leagueId || '').toUpperCase();
    if (id === 'CFB') {
        // Football
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}" aria-hidden="true"><ellipse cx="12" cy="12" rx="9.5" ry="5.5" transform="rotate(-35 12 12)"/><path d="M9.5 14.5 14.5 9.5"/><path d="M10.5 11.5 12.5 13.5"/><path d="M12.5 9.5 14.5 11.5"/><path d="M8.5 13.5 10.5 15.5"/></svg>`;
    }
    if (id === 'CBB') {
        // Basketball
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5v19"/><path d="M5.5 5.5a11 11 0 0 1 0 13"/><path d="M18.5 5.5a11 11 0 0 0 0 13"/></svg>`;
    }
    if (id === 'CBASE') {
        // Baseball
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M6.5 4.8a9 9 0 0 1 0 14.4"/><path d="M17.5 4.8a9 9 0 0 0 0 14.4"/></svg>`;
    }
    if (id === 'NHL') {
        // Hockey stick & puck
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}" aria-hidden="true"><path d="M19 3 9 18.5a2 2 0 0 1-1.7.9H4.5a1.5 1.5 0 0 1 0-3H7"/><circle cx="17.5" cy="19.5" r="1.5" fill="currentColor"/></svg>`;
    }
    const cfg = getLeagueConfig(id);
    return `<i data-lucide="${cfg.icon || 'trophy'}" class="${className}"></i>`;
}

function getPickemLeagues() {
    return LEAGUE_REGISTRY.filter(l => l.hasPickemHub);
}

function getDynamicPickemLeagues() {
    return LEAGUE_REGISTRY.filter(l => l.hasPickemHub && !l.hasLegacyEngine);
}

function isLegacyLeague(leagueId) {
    const cfg = LEAGUE_REGISTRY_MAP[String(leagueId || '').toUpperCase()];
    return Boolean(cfg && cfg.hasLegacyEngine);
}

function getIsoWeekKey(dateStr) {
    const clean = String(dateStr || '').slice(0, 10);
    const m = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const dt = m
        ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
        : new Date();
    const dayNum = dt.getUTCDay() || 7;
    dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
    return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getIsoWeekLabel(weekKey) {
    const m = String(weekKey || '').match(/^(\d{4})-W(\d{2})$/);
    if (!m) return String(weekKey || 'This Week');
    return `Week ${Number(m[2])} (${m[1]})`;
}

function formatPeriodLabel(sportType, period, clock, statusDetail, statusState) {
    const detail = String(statusDetail || '').trim();
    if (statusState === 'post' || /^final/i.test(detail)) {
        return detail.replace(/\s*\(OT\)/i, ' OT') || 'FINAL';
    }
    if (statusState === 'pre') {
        return detail || 'Scheduled';
    }
    if (detail && !/^(in progress|live)$/i.test(detail)) {
        return detail
            .replace(/\s+Quarter/i, '')
            .replace(/\s+Qtr/i, '')
            .replace(/^Halftime$/i, 'HALF')
            .replace(/^End of (\d+)/i, 'END $1');
    }
    const p = Number(period) || 0;
    const clk = String(clock || '').trim();
    if (!p && !clk) return 'LIVE';

    let pStr = '';
    if (sportType === 'baseball') {
        pStr = p ? `Inn ${p}` : '';
    } else if (sportType === 'hockey') {
        pStr = p === 1 ? 'P1' : p === 2 ? 'P2' : p === 3 ? 'P3' : p === 4 ? 'OT' : p > 4 ? `${p - 3}OT` : '';
    } else if (sportType === 'basketball') {
        if (p >= 1 && p <= 4) pStr = `Q${p}`;
        else if (p === 5) pStr = 'OT';
        else if (p > 5) pStr = `${p - 4}OT`;
    } else {
        pStr = p === 1 ? 'Q1' : p === 2 ? 'Q2' : p === 3 ? 'Q3' : p === 4 ? 'Q4' : p === 5 ? 'OT' : p > 5 ? `${p - 4}OT` : '';
    }
    if (pStr && clk) return `${pStr} ${clk}`;
    return pStr || clk || 'LIVE';
}
