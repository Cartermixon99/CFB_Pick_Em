// ==========================================
// COMPREHENSIVE 7-LEAGUE SPORTS WATCH GUIDE & DAILY WATCH GUIDE
// ==========================================

const WATCH_GUIDE_LEAGUES = [
    {
        id: 'CFB',
        label: 'College Football',
        shortLabel: 'CFB',
        espnPath: 'football/college-football',
        scoreboardQuery: 'groups=80&limit=250',
        teamsQuery: 'groups=80&limit=250',
        durationMin: 210,
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        accentColor: '#F59E0B',
    },
    {
        id: 'NFL',
        label: 'NFL',
        shortLabel: 'NFL',
        espnPath: 'football/nfl',
        scoreboardQuery: 'limit=50',
        teamsQuery: 'limit=50',
        durationMin: 195,
        badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
        accentColor: '#3B82F6',
    },
    {
        id: 'CBB',
        label: 'College Basketball',
        shortLabel: 'CBB',
        espnPath: 'basketball/mens-college-basketball',
        scoreboardQuery: 'groups=50&limit=400',
        teamsQuery: 'groups=50&limit=500',
        durationMin: 135,
        badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
        accentColor: '#F97316',
    },
    {
        id: 'NBA',
        label: 'NBA',
        shortLabel: 'NBA',
        espnPath: 'basketball/nba',
        scoreboardQuery: 'limit=50',
        teamsQuery: 'limit=50',
        durationMin: 150,
        badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
        accentColor: '#F43F5E',
    },
    {
        id: 'MLB',
        label: 'MLB',
        shortLabel: 'MLB',
        espnPath: 'baseball/mlb',
        scoreboardQuery: 'limit=50',
        teamsQuery: 'limit=50',
        durationMin: 165,
        badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        accentColor: '#10B981',
    },
    {
        id: 'NHL',
        label: 'NHL',
        shortLabel: 'NHL',
        espnPath: 'hockey/nhl',
        scoreboardQuery: 'limit=50',
        teamsQuery: 'limit=50',
        durationMin: 150,
        badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
        accentColor: '#06B6D4',
    },
    {
        id: 'CBASE',
        label: 'College Baseball',
        shortLabel: 'CBASE',
        espnPath: 'baseball/college-baseball',
        scoreboardQuery: 'limit=300',
        teamsQuery: 'limit=400',
        durationMin: 180,
        badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
        accentColor: '#A855F7',
    },
];

const WATCH_GUIDE_LEAGUE_MAP = Object.fromEntries(WATCH_GUIDE_LEAGUES.map(l => [l.id, l]));

const CHANNEL_ALIAS_MAP = {
    'espn plus': 'ESPN+',
    'espn+': 'ESPN+',
    'secn+': 'SECN+',
    'sec network+': 'SECN+',
    'sec network': 'SEC Network',
    'secn': 'SEC Network',
    'accn': 'ACC Network',
    'acc network': 'ACC Network',
    'accnx': 'ACCNX',
    'btn': 'Big Ten Network',
    'big ten network': 'Big Ten Network',
    'b1g+': 'B1G+',
    'big ten+': 'B1G+',
    'cbssn': 'CBS Sports Network',
    'cbs sports network': 'CBS Sports Network',
    'fs1': 'FS1',
    'fox sports 1': 'FS1',
    'fs2': 'FS2',
    'fox sports 2': 'FS2',
    'nbatv': 'NBA TV',
    'nba tv': 'NBA TV',
    'nfln': 'NFL Network',
    'nfl network': 'NFL Network',
    'nfl+': 'NFL+',
    'nhln': 'NHL Network',
    'nhl network': 'NHL Network',
    'mlbn': 'MLB Network',
    'mlb network': 'MLB Network',
    'mlb.tv': 'MLB.TV',
    'amazon prime video': 'Prime Video',
    'prime video': 'Prime Video',
    'peacock': 'Peacock',
    'paramount+': 'Paramount+',
    'apple tv+': 'Apple TV+',
    'the cw': 'The CW',
    'the cw network': 'The CW',
    'cw': 'The CW',
    'trutv': 'truTV',
    'espnnews': 'ESPNews',
    'espnews': 'ESPNews',
    'espnu': 'ESPNU',
    'espn2': 'ESPN2',
    'espn3': 'ESPN3',
    'espn deportes': 'ESPN Deportes',
    'espn unlimited': 'ESPN Unlimited',
    'espn': 'ESPN',
    'abc': 'ABC',
    'cbs': 'CBS',
    'nbc': 'NBC',
    'fox': 'FOX',
    'fox deportes': 'FOX Deportes',
    'tnt': 'TNT',
    'tbs': 'TBS',
    'max': 'Max',
    'usa': 'USA Network',
    'usa net': 'USA Network',
    'cnbc': 'CNBC',
    'golf': 'Golf Channel',
    'golf channel': 'Golf Channel',
    'nfl redzone': 'NFL RedZone',
    'big 12 now': 'Big 12 Now',
    'flosports': 'FloSports',
    'flobaseball': 'FloBaseball',
    'flohoops': 'FloHoops',
    'flocollege': 'FloCollege',
    'netflix': 'Netflix',
    'youtube': 'YouTube',
    'youtube tv': 'YouTube TV',
    'roku': 'The Roku Channel',
    'the roku channel': 'The Roku Channel',
    'nba league pass': 'NBA League Pass',
    'nhl.tv': 'NHL.TV',
    'telemundo': 'Telemundo',
    'universo': 'Universo',
    'univision': 'Univision',
    'tudn': 'TUDN',
    'ion': 'ION',
    // Atlanta Television Market Regional Networks
    'fanduel sports network south': 'FanDuel Sports Network South',
    'fanduel sports south': 'FanDuel Sports Network South',
    'fanduel sn south': 'FanDuel Sports Network South',
    'fdsn south': 'FanDuel Sports Network South',
    'fdsnso': 'FanDuel Sports Network South',
    'fdsn-so': 'FanDuel Sports Network South',
    'bally sports south': 'FanDuel Sports Network South',
    'bss': 'FanDuel Sports Network South',
    'fox sports south': 'FanDuel Sports Network South',
    'fanduel sports network southeast': 'FanDuel Sports Network Southeast',
    'fanduel sports southeast': 'FanDuel Sports Network Southeast',
    'fanduel sn southeast': 'FanDuel Sports Network Southeast',
    'fdsn southeast': 'FanDuel Sports Network Southeast',
    'fdsnse': 'FanDuel Sports Network Southeast',
    'fdsn-se': 'FanDuel Sports Network Southeast',
    'bally sports southeast': 'FanDuel Sports Network Southeast',
    'bsse': 'FanDuel Sports Network Southeast',
    'fox sports southeast': 'FanDuel Sports Network Southeast',
    'peachtree tv': 'Peachtree TV',
    'peachtree': 'Peachtree TV',
    'wpch': 'Peachtree TV',
    'wpch-tv': 'Peachtree TV',
    'peachtree sports network': 'Peachtree Sports Network',
    'wsb': 'WSB-TV',
    'wsb-tv': 'WSB-TV',
    'waga': 'WAGA',
    'fox 5 atlanta': 'WAGA',
    'wanf': 'WANF',
    'wgcl': 'WANF',
    'wxia': 'WXIA',
    '11alive': 'WXIA',
    'wupa': 'WUPA',
    'watl': 'WATL',
};

const NATIONAL_BROADCAST_ORDER = [
    'ABC', 'CBS', 'NBC', 'FOX', 'The CW', 'ION',
    'ESPN', 'ESPN2', 'ESPNU', 'ESPNews', 'ESPN3', 'FS1', 'FS2',
    'TNT', 'TBS', 'truTV', 'USA Network', 'CNBC', 'Golf Channel',
    'NFL Network', 'NFL RedZone', 'NBA TV', 'NHL Network', 'MLB Network',
    'CBS Sports Network', 'SEC Network', 'Big Ten Network', 'ACC Network',
    'ESPN Deportes', 'FOX Deportes', 'Telemundo', 'Universo', 'Univision', 'TUDN',
];

const ATLANTA_REGIONAL_ORDER = [
    'FanDuel Sports Network Southeast',
    'FanDuel Sports Network South',
    'Peachtree TV',
    'Peachtree Sports Network',
    'WSB-TV',
    'WAGA',
    'WANF',
    'WXIA',
    'WUPA',
    'WATL',
];

const ATLANTA_REGIONAL_SET = new Set(ATLANTA_REGIONAL_ORDER.map(c => c.toLowerCase()));

const ATLANTA_MARKET_TEAMS = new Set([
    'atlanta hawks', 'hawks',
    'atlanta braves', 'braves',
    'atlanta falcons', 'falcons',
    'georgia bulldogs', 'georgia',
    'georgia tech yellow jackets', 'georgia tech',
    'georgia state panthers', 'georgia state',
    'kennesaw state owls', 'kennesaw state',
]);

const STREAMING_SERVICE_OPTIONS = [
    'ESPN+', 'ESPN Unlimited', 'SECN+', 'ACCNX', 'B1G+', 'Big 12 Now',
    'Peacock', 'Prime Video', 'Apple TV+', 'Paramount+', 'Max',
    'Netflix', 'Hulu', 'YouTube', 'YouTube TV', 'The Roku Channel',
    'NFL+', 'MLB.TV', 'NBA League Pass', 'NHL.TV', 'FloSports',
];

const STREAMING_CHANNELS = new Set([
    ...STREAMING_SERVICE_OPTIONS,
    'FloBaseball', 'FloHoops', 'FloCollege',
]);

const OUT_OF_MARKET_PASS_CHANNELS = new Set([
    'NBA League Pass', 'MLB.TV', 'NHL.TV',
]);

// --- MODULE RUNTIME STATE ---
let watchGuideSubTab = 'grid'; // 'grid' | 'daily' | 'prefs'
let watchGuideSelectedDate = ''; // YYYY-MM-DD in active timezone
let watchGuideLoading = false;
let watchGuideError = '';
let watchGuideEventsCache = new Map(); // cacheKey -> { fetchedAt, events }
let watchGuideLoadedEvents = []; // events for active date (before user filtering)
let watchGuideTeamsDirectory = {}; // leagueId -> [{ id, name, shortName, abbr, logo }]
let watchGuideTeamsLoading = {};
let watchGuideListenerAttached = false;
let watchGuideSaveTimer = null;

// Ephemeral view filters (not overwriting saved prefs)
let wgGridPreviewAll = false;
let wgGridLeagueFilter = 'ALL';
let wgGridChannelQuery = '';
let wgDailyShowEmptyHours = false;
let wgDailyIncludeAllLeagues = false;
let wgQuadIncludeAllLeagues = false;
let wgDailyPinnedOverrides = {}; // { [hourIndex]: gameUid }
let wgDailyExpandedHours = {}; // { [hourIndex]: boolean }
let wgTeamSearchQueries = {}; // { [leagueId]: string }
let wgLeagueSortableInstance = null;

function wgEscape(value) {
    if (typeof highlightEscape === 'function') return highlightEscape(value);
    return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

function getDefaultWatchGuidePrefs() {
    const detectedTz = (typeof Intl !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'America/New_York';
    return {
        leagueMode: {
            CFB: 'all',
            NFL: 'all',
            CBB: 'all',
            NBA: 'all',
            MLB: 'all',
            NHL: 'all',
            CBASE: 'all',
        },
        favoriteTeams: {
            CFB: [],
            NFL: [],
            CBB: [],
            NBA: [],
            MLB: [],
            NHL: [],
            CBASE: [],
        },
        leaguePriority: ['CFB', 'NFL', 'CBB', 'NBA', 'MLB', 'NHL', 'CBASE'],
        streamingServices: Object.fromEntries(STREAMING_SERVICE_OPTIONS.map(s => [s, true])),
        quadAddedUids: [],
        quadRemovedUids: [],
        timezone: detectedTz,
    };
}

let watchGuidePrefs = getDefaultWatchGuidePrefs();

function normalizeWatchGuidePrefs(raw) {
    const def = getDefaultWatchGuidePrefs();
    if (!raw || typeof raw !== 'object') return def;
    const out = getDefaultWatchGuidePrefs();

    if (raw.leagueMode && typeof raw.leagueMode === 'object') {
        WATCH_GUIDE_LEAGUES.forEach(l => {
            const m = raw.leagueMode[l.id];
            out.leagueMode[l.id] = (m === 'favorites' || m === 'favorites_playoffs') ? m : 'all';
        });
    }
    if (raw.favoriteTeams && typeof raw.favoriteTeams === 'object') {
        WATCH_GUIDE_LEAGUES.forEach(l => {
            const arr = Array.isArray(raw.favoriteTeams[l.id]) ? raw.favoriteTeams[l.id] : [];
            out.favoriteTeams[l.id] = arr
                .filter(t => t && (t.name || t.shortName))
                .map(t => ({
                    id: t.id ? String(t.id) : '',
                    name: String(t.name || t.shortName),
                    shortName: String(t.shortName || t.name),
                    abbr: String(t.abbr || ''),
                    logo: t.logo ? String(t.logo) : '',
                }));
        });
    }
    if (Array.isArray(raw.leaguePriority)) {
        const valid = raw.leaguePriority.filter(id => WATCH_GUIDE_LEAGUE_MAP[id]);
        WATCH_GUIDE_LEAGUES.forEach(l => {
            if (!valid.includes(l.id)) valid.push(l.id);
        });
        out.leaguePriority = valid;
    }
    if (raw.streamingServices && typeof raw.streamingServices === 'object') {
        STREAMING_SERVICE_OPTIONS.forEach(svc => {
            if (typeof raw.streamingServices[svc] === 'boolean') {
                out.streamingServices[svc] = raw.streamingServices[svc];
            }
        });
    }
    if (Array.isArray(raw.quadAddedUids)) {
        out.quadAddedUids = Array.from(new Set(raw.quadAddedUids.map(String).filter(Boolean)));
    }
    if (Array.isArray(raw.quadRemovedUids)) {
        out.quadRemovedUids = Array.from(new Set(raw.quadRemovedUids.map(String).filter(Boolean)));
    }
    if (raw.timezone && typeof raw.timezone === 'string') {
        out.timezone = raw.timezone;
    }
    return out;
}

function getWatchGuideStorageKey() {
    const user = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : 'guest';
    return `watchGuidePrefs_v1_${user}`;
}

function loadLocalWatchGuidePrefs() {
    try {
        const raw = localStorage.getItem(getWatchGuideStorageKey());
        if (raw) {
            watchGuidePrefs = normalizeWatchGuidePrefs(JSON.parse(raw));
            return;
        }
    } catch (e) {}
    watchGuidePrefs = getDefaultWatchGuidePrefs();
}

function saveWatchGuidePrefs(toastMsg = 'Watch Guide Preferences Saved') {
    try {
        localStorage.setItem(getWatchGuideStorageKey(), JSON.stringify(watchGuidePrefs));
    } catch (e) {}

    if (typeof currentUser !== 'undefined' && currentUser && typeof db !== 'undefined') {
        clearTimeout(watchGuideSaveTimer);
        watchGuideSaveTimer = setTimeout(() => {
            db.ref('watch_guide/' + currentUser).set(watchGuidePrefs).then(() => {
                if (toastMsg && typeof showSaveToast === 'function') showSaveToast(toastMsg);
            }).catch(() => {});
        }, 250);
    } else if (toastMsg && typeof showSaveToast === 'function') {
        showSaveToast(toastMsg);
    }
    const homeSec = document.getElementById('section-home');
    if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeContentOnly === 'function') {
        renderHomeContentOnly();
    }
}

function ensureWatchGuideUserSync() {
    loadLocalWatchGuidePrefs();
    if (!watchGuideListenerAttached && typeof currentUser !== 'undefined' && currentUser && typeof db !== 'undefined') {
        watchGuideListenerAttached = true;
        try {
            db.ref('watch_guide/' + currentUser).on('value', (snap) => {
                const val = snap.val();
                if (val) {
                    watchGuidePrefs = normalizeWatchGuidePrefs(val);
                    try {
                        localStorage.setItem(getWatchGuideStorageKey(), JSON.stringify(watchGuidePrefs));
                    } catch (e) {}
                    const sec = document.getElementById('section-watchguide');
                    if (sec && !sec.classList.contains('hidden')) {
                        renderWatchGuideActiveSubTab();
                    }
                    const homeSec = document.getElementById('section-home');
                    if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeContentOnly === 'function') {
                        renderHomeContentOnly();
                    }
                }
            }, () => {});
        } catch (e) {}
    }
}

function resetWatchGuideUserSync() {
    watchGuideListenerAttached = false;
    ensureWatchGuideUserSync();
    const sec = document.getElementById('section-watchguide');
    if (sec && !sec.classList.contains('hidden')) {
        renderWatchGuideView();
    }
}

// ==========================================
// TIMEZONE & DATE HELPERS
// ==========================================

function getActiveWatchGuideTimeZone() {
    return (typeof Intl !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'America/New_York';
}

function formatDateInTimeZone(dateObj, timeZone) {
    try {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).formatToParts(dateObj);
        const y = parts.find(p => p.type === 'year')?.value;
        const m = parts.find(p => p.type === 'month')?.value;
        const d = parts.find(p => p.type === 'day')?.value;
        if (y && m && d) return `${y}-${m}-${d}`;
    } catch (e) {}
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getTimeZoneOffsetMs(utcMs, timeZone) {
    try {
        const d = new Date(utcMs);
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone,
            hour12: false,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        }).formatToParts(d);
        const map = {};
        parts.forEach(p => { map[p.type] = p.value; });
        const hr = map.hour === '24' ? 0 : Number(map.hour);
        const asUtc = Date.UTC(
            Number(map.year),
            Number(map.month) - 1,
            Number(map.day),
            hr,
            Number(map.minute),
            Number(map.second)
        );
        return asUtc - utcMs;
    } catch (e) {
        return -new Date(utcMs).getTimezoneOffset() * 60000;
    }
}

function getDayWindowBounds(dateStr, timeZone) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const approxStart = Date.UTC(y, m - 1, d, 0, 0, 0);
    const offsetStart = getTimeZoneOffsetMs(approxStart, timeZone);
    const dayStartMs = approxStart - offsetStart;
    // Handle DST transitions cleanly by computing next day's midnight independently
    const approxEnd = Date.UTC(y, m - 1, d + 1, 0, 0, 0);
    const offsetEnd = getTimeZoneOffsetMs(approxEnd, timeZone);
    const dayEndMs = approxEnd - offsetEnd;
    return { dayStartMs, dayEndMs };
}

function shiftDateString(dateStr, deltaDays) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
}

function formatHourLabel(hour24) {
    const h = ((hour24 % 24) + 24) % 24;
    if (h === 0) return '12 AM';
    if (h < 12) return `${h} AM`;
    if (h === 12) return '12 PM';
    return `${h - 12} PM`;
}

function formatTimeShortInZone(ms, timeZone) {
    try {
        return new Date(ms).toLocaleTimeString('en-US', {
            timeZone,
            hour: 'numeric',
            minute: '2-digit',
        });
    } catch (e) {
        return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
}

// ==========================================
// BROADCAST NORMALIZATION & CHANNEL SORTING
// ==========================================

function normalizeSingleChannel(rawName) {
    if (!rawName) return '';
    const cleaned = String(rawName).replace(/\s+/g, ' ').trim();
    if (!cleaned || /^(tbd|tba|none|n\/a)$/i.test(cleaned)) return '';
    const lower = cleaned.toLowerCase();
    if (CHANNEL_ALIAS_MAP[lower]) return CHANNEL_ALIAS_MAP[lower];
    return cleaned;
}

function getChannelTierAndSort(channelName) {
    if (!channelName || channelName === 'Unlisted / TBD') return { tier: 5, order: 9999, label: 'Unlisted' };
    const natIdx = NATIONAL_BROADCAST_ORDER.findIndex(c => c.toLowerCase() === channelName.toLowerCase());
    if (natIdx !== -1) {
        return { tier: natIdx < 6 ? 1 : 2, order: natIdx, label: natIdx < 6 ? 'National Broadcast' : 'National Cable' };
    }
    const atlIdx = ATLANTA_REGIONAL_ORDER.findIndex(c => c.toLowerCase() === channelName.toLowerCase());
    if (atlIdx !== -1) {
        return { tier: 3, order: 200 + atlIdx, label: 'Atlanta Regional' };
    }
    const isStream = STREAMING_CHANNELS.has(channelName) || /^(espn\+|secn\+|accnx|b1g\+|peacock|prime video|apple tv\+|paramount\+|flo|max|nfl\+|mlb\.tv|nba league pass|nhl\.tv)/i.test(channelName);
    if (isStream) {
        return { tier: 4, order: 500, label: 'Streaming' };
    }
    return { tier: 5, order: 900, label: 'Other Regional' };
}

function isAllowedWatchGuideChannel(channelName) {
    const { tier } = getChannelTierAndSort(channelName);
    return tier === 1 || tier === 2 || tier === 3 || tier === 4;
}

function isAtlantaMarketTeam(teamObj) {
    if (!teamObj) return false;
    const names = [teamObj.name, teamObj.shortName].map(v => String(v || '').trim().toLowerCase()).filter(Boolean);
    return names.some(n => ATLANTA_MARKET_TEAMS.has(n));
}

function getStreamingPreferenceKey(channelName) {
    if (!channelName) return '';
    if (STREAMING_SERVICE_OPTIONS.includes(channelName)) return channelName;
    if (/^flo/i.test(channelName)) return 'FloSports';
    return channelName;
}

function isStreamingChannelEnabled(channelName, prefs = watchGuidePrefs) {
    if (getChannelTierAndSort(channelName).tier !== 4) return true;
    const map = prefs?.streamingServices;
    if (!map || typeof map !== 'object') return true;
    const key = getStreamingPreferenceKey(channelName);
    return map[key] !== false;
}

function resolveEffectiveWatchGuideChannels(channels, prefs = watchGuidePrefs) {
    const allowed = (channels || []).filter(ch => isAllowedWatchGuideChannel(ch) && isStreamingChannelEnabled(ch, prefs));
    if (!allowed.length) return [];
    const trueNational = allowed.filter(ch => {
        const tier = getChannelTierAndSort(ch).tier;
        return (tier === 1 || tier === 2 || tier === 4) && !OUT_OF_MARKET_PASS_CHANNELS.has(ch);
    });
    if (trueNational.length) return trueNational;
    const atlRegional = allowed.filter(ch => getChannelTierAndSort(ch).tier === 3);
    if (atlRegional.length) return atlRegional;
    return allowed;
}

function normalizeBroadcastNames(competition, context = {}) {
    if (!competition) return [];
    const rawTokens = [];
    const isAtlGame = isAtlantaMarketTeam(context.home) || isAtlantaMarketTeam(context.away);

    const isLocalOnlyMarket = marketVal => {
        const m = String(marketVal || '').trim().toLowerCase();
        return m === 'home' || m === 'away' || m === 'local' || m === 'regional';
    };

    if (Array.isArray(competition.broadcasts)) {
        competition.broadcasts.forEach(b => {
            if (!b) return;
            const localMarket = isLocalOnlyMarket(b.market?.type || b.market);
            const entries = [];
            if (Array.isArray(b.names)) entries.push(...b.names);
            if (b.media && b.media.shortName) entries.push(b.media.shortName);
            if (typeof b.name === 'string') entries.push(b.name);
            entries.forEach(tok => rawTokens.push({ tok, localMarket }));
        });
    }
    if (Array.isArray(competition.geoBroadcasts)) {
        competition.geoBroadcasts.forEach(gb => {
            if (!gb) return;
            const localMarket = isLocalOnlyMarket(gb.market?.type || gb.market);
            const tok = (gb.media && (gb.media.shortName || gb.media.name)) || '';
            if (tok) rawTokens.push({ tok, localMarket });
        });
    }
    if (typeof competition.broadcast === 'string' && competition.broadcast.trim()) {
        rawTokens.push({ tok: competition.broadcast, localMarket: false });
    }

    const channels = [];
    const seen = new Set();

    rawTokens.forEach(({ tok, localMarket }) => {
        String(tok || '')
            .split(/[,/|]+/)
            .map(part => {
                let ch = normalizeSingleChannel(part);
                if (isAtlGame && /^(fanduel sports network|fanduel sn|fdsn|bally sports)$/i.test(ch)) {
                    ch = context.league === 'MLB' ? 'FanDuel Sports Network South' : 'FanDuel Sports Network Southeast';
                }
                return ch;
            })
            .filter(Boolean)
            .forEach(ch => {
                if (!isAllowedWatchGuideChannel(ch)) return;
                const tier = getChannelTierAndSort(ch).tier;
                // Ignore non-Atlanta local-market TV entries unless explicitly streaming or Atlanta regional
                if (localMarket && tier !== 4 && tier !== 3) return;
                const key = ch.toLowerCase();
                if (!seen.has(key)) {
                    seen.add(key);
                    channels.push(ch);
                }
            });
    });

    return resolveEffectiveWatchGuideChannels(channels);
}

function sortChannels(channelList) {
    return [...channelList].sort((a, b) => {
        const ka = getChannelTierAndSort(a);
        const kb = getChannelTierAndSort(b);
        if (ka.tier !== kb.tier) return ka.tier - kb.tier;
        if (ka.order !== kb.order) return ka.order - kb.order;
        return a.localeCompare(b);
    });
}

// ==========================================
// ESPN MULTI-LEAGUE FETCHING & NORMALIZATION
// ==========================================

function extractTeamObj(competitor, leagueId = '') {
    const t = competitor?.team || {};
    const name = t.displayName || t.shortDisplayName || t.location || t.name || 'TBD';
    const shortName = t.shortDisplayName || t.location || t.abbreviation || name;
    const abbr = t.abbreviation || shortName.slice(0, 4).toUpperCase();
    let logo = t.logo || (Array.isArray(t.logos) && t.logos[0]?.href) || '';
    if (!logo && name && name !== 'TBD') {
        if (typeof teamLogos !== 'undefined' && teamLogos[name]) {
            logo = teamLogos[name];
        } else if (leagueId && Array.isArray(watchGuideTeamsDirectory[leagueId])) {
            const normTarget = normTeamToken(name);
            const found = watchGuideTeamsDirectory[leagueId].find(x => (t.id && x.id === String(t.id)) || normTeamToken(x.name) === normTarget);
            if (found && found.logo) logo = found.logo;
        }
        if (!logo && leagueId === 'NFL') {
            const nflMatch = NFL_STATIC_TEAM_MAP[normTeamToken(name)];
            if (nflMatch) logo = nflMatch.logo;
        }
    }
    const rankRaw = parseInt(competitor?.curatedRank?.current ?? competitor?.rank ?? 0, 10);
    const rank = Number.isInteger(rankRaw) && rankRaw >= 1 && rankRaw <= 25 ? rankRaw : null;
    const recArr = Array.isArray(competitor?.records) ? competitor.records : [];
    const totalRec = recArr.find(r => r && (r.type === 'total' || r.name === 'overall')) || recArr[0];
    const record = totalRec?.summary || t.recordSummary || '';
    const color = t.color ? `#${String(t.color).replace(/^#/, '')}` : null;
    const alternateColor = t.alternateColor ? `#${String(t.alternateColor).replace(/^#/, '')}` : null;
    const scoreNum = competitor?.score !== undefined && competitor?.score !== '' ? Number(competitor.score) : null;
    return {
        id: t.id ? String(t.id) : '',
        name,
        shortName,
        abbr,
        logo,
        rank,
        record,
        color,
        alternateColor,
        score: Number.isFinite(scoreNum) ? scoreNum : null,
        winner: Boolean(competitor?.winner),
    };
}

function normalizeWatchGuideEvent(event, leagueConfig) {
    if (!event || !Array.isArray(event.competitions) || !event.competitions[0]) return null;
    const comp = event.competitions[0];
    if (comp.status?.type?.name === 'STATUS_CANCELED') return null;
    const competitors = comp.competitors || [];
    if (competitors.length < 2) return null;

    const homeComp = competitors.find(c => c.homeAway === 'home') || competitors[0];
    const awayComp = competitors.find(c => c.homeAway === 'away') || competitors[1];
    const home = extractTeamObj(homeComp, leagueConfig?.id || '');
    const away = extractTeamObj(awayComp, leagueConfig?.id || '');

    if (home.name === 'TBD' && away.name === 'TBD') return null;

    const startMs = Date.parse(event.date || comp.date);
    if (!Number.isFinite(startMs)) return null;

    const statusState = comp.status?.type?.state || 'pre';
    const statusDetail = comp.status?.type?.shortDetail || comp.status?.type?.detail || '';
    const period = Number(comp.status?.period || 0);
    const clock = comp.status?.displayClock || '';

    const baseEndMs = startMs + leagueConfig.durationMin * 60000;
    const endMs = statusState === 'in'
        ? Math.max(baseEndMs, Date.now() + 30 * 60000)
        : baseEndMs;

    const channels = normalizeBroadcastNames(comp, { home, away, league: leagueConfig.id });
    if (!channels.length) return null;
    const oddsItem = Array.isArray(comp.odds) && comp.odds[0] ? comp.odds[0] : null;
    const spreadVal = oddsItem && oddsItem.spread !== undefined ? Number(oddsItem.spread) : null;
    const ouVal = oddsItem && oddsItem.overUnder !== undefined ? Number(oddsItem.overUnder) : null;

    const rawNotes = comp.notes || event.notes || [];
    const headline = Array.isArray(rawNotes) ? (rawNotes[0]?.headline || rawNotes[0]?.text || '') : '';
    const venue = comp.venue?.fullName || '';

    const seasonType = Number(event.season?.type ?? comp.season?.type ?? 0);
    const seasonSlug = String(event.season?.slug || comp.season?.slug || '');
    const compTypeAbbr = String(comp.type?.abbreviation || comp.type?.shortName || '').toUpperCase();
    const playoffSearchText = `${headline} ${event.name || ''} ${event.shortName || ''}`;
    const isCorePlayoffMatch = /(playoff|cfp|national championship|wild card|divisional|conference championship|super bowl|nba finals|play-in|stanley cup|world series|alds|nlds|alcs|nlcs|ncaa.*tournament|march madness|sweet 16|elite eight|final four|college world series|super regional|\bregional\b)/i.test(playoffSearchText);
    const isPostseason = seasonType === 3 || /post[- ]?season/i.test(seasonSlug) || /\bbowl\b/i.test(playoffSearchText) || compTypeAbbr === 'POST';
    const isPlayoff = Boolean(isCorePlayoffMatch || isPostseason);
    const playoffTier = isCorePlayoffMatch ? 2 : (isPostseason ? (leagueConfig.id === 'CFB' ? 1 : 2) : 0);

    return {
        uid: `${leagueConfig.id}_${event.id}`,
        eventId: String(event.id),
        league: leagueConfig.id,
        leagueLabel: leagueConfig.label,
        startMs,
        endMs,
        durationMin: leagueConfig.durationMin,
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
        venue,
        isPlayoff,
        playoffTier,
        espnUrl: Array.isArray(event.links) ? (event.links.find(l => l.rel?.includes('summary'))?.href || event.links[0]?.href || '') : '',
    };
}

async function fetchLeagueDateScoreboard(leagueConfig, yyyymmdd, forceRefresh = false) {
    const cacheKey = `${leagueConfig.id}_${yyyymmdd}`;
    const cached = watchGuideEventsCache.get(cacheKey);
    const now = Date.now();
    if (!forceRefresh && cached && (now - cached.fetchedAt) < 120000) {
        return cached.events;
    }

    const url = `https://site.api.espn.com/apis/site/v2/sports/${leagueConfig.espnPath}/scoreboard?dates=${yyyymmdd}&${leagueConfig.scoreboardQuery}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${leagueConfig.shortLabel} HTTP ${res.status}`);
    const data = await res.json();
    const events = (data.events || [])
        .map(ev => normalizeWatchGuideEvent(ev, leagueConfig))
        .filter(Boolean);

    // Seed global teamLogos & directory from live results
    events.forEach(ev => {
        if (typeof teamLogos !== 'undefined') {
            if (ev.home.logo && ev.home.name) teamLogos[ev.home.name] = ev.home.logo;
            if (ev.away.logo && ev.away.name) teamLogos[ev.away.name] = ev.away.logo;
        }
        mergeTeamsIntoDirectory(leagueConfig.id, [ev.home, ev.away]);
    });

    watchGuideEventsCache.set(cacheKey, { fetchedAt: now, events });
    return events;
}

let watchGuideFetchToken = 0;

async function fetchAllLeaguesForSelectedDate(forceRefresh = false) {
    const tz = getActiveWatchGuideTimeZone();
    if (!watchGuideSelectedDate) {
        watchGuideSelectedDate = formatDateInTimeZone(new Date(), tz);
    }

    const requestToken = ++watchGuideFetchToken;
    const { dayStartMs, dayEndMs } = getDayWindowBounds(watchGuideSelectedDate, tz);
    const prevDateStr = shiftDateString(watchGuideSelectedDate, -1).replace(/-/g, '');
    const curDateStr = watchGuideSelectedDate.replace(/-/g, '');
    const nextDateStr = shiftDateString(watchGuideSelectedDate, 1).replace(/-/g, '');

    watchGuideLoading = true;
    watchGuideError = '';
    renderWatchGuideActiveSubTab();

    const dateCodes = [prevDateStr, curDateStr, nextDateStr];
    const tasks = [];
    WATCH_GUIDE_LEAGUES.forEach(league => {
        dateCodes.forEach(dc => {
            tasks.push(
                fetchLeagueDateScoreboard(league, dc, forceRefresh)
                    .then(list => ({ ok: true, list }))
                    .catch(err => ({ ok: false, league: league.id, err }))
            );
        });
    });

    const settled = await Promise.all(tasks);
    if (requestToken !== watchGuideFetchToken) return;
    const dedup = new Map();
    let anySuccess = false;
    const failedLeagues = new Set();

    settled.forEach(item => {
        if (item.ok) {
            anySuccess = true;
            item.list.forEach(ev => {
                // Keep event if its broadcast window overlaps [dayStartMs, dayEndMs)
                if (ev.endMs > dayStartMs && ev.startMs < dayEndMs) {
                    const existing = dedup.get(ev.uid);
                    if (!existing || (ev.channels && ev.channels.length > (existing.channels?.length || 0))) {
                        dedup.set(ev.uid, ev);
                    }
                }
            });
        } else {
            failedLeagues.add(item.league);
        }
    });

    watchGuideLoadedEvents = Array.from(dedup.values()).sort((a, b) => a.startMs - b.startMs);
    watchGuideLoading = false;
    if (!anySuccess && failedLeagues.size) {
        watchGuideError = 'Unable to reach ESPN scoreboards right now. Check your connection and click Refresh.';
    } else if (failedLeagues.size) {
        watchGuideError = `Partial feed notice: failed to refresh ${Array.from(failedLeagues).join(', ')}.`;
    }

    renderWatchGuideActiveSubTab();
    const homeSec = document.getElementById('section-home');
    if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeContentOnly === 'function') {
        renderHomeContentOnly();
    }
}

// ==========================================
// TEAM DIRECTORY FOR FAVORITE PICKER
// ==========================================

const NFL_STATIC_TEAM_SEED = [
    ['Arizona Cardinals', '22', 'ARI'], ['Atlanta Falcons', '1', 'ATL'], ['Baltimore Ravens', '33', 'BAL'],
    ['Buffalo Bills', '2', 'BUF'], ['Carolina Panthers', '29', 'CAR'], ['Chicago Bears', '3', 'CHI'],
    ['Cincinnati Bengals', '4', 'CIN'], ['Cleveland Browns', '5', 'CLE'], ['Dallas Cowboys', '6', 'DAL'],
    ['Denver Broncos', '7', 'DEN'], ['Detroit Lions', '8', 'DET'], ['Green Bay Packers', '9', 'GB'],
    ['Houston Texans', '34', 'HOU'], ['Indianapolis Colts', '11', 'IND'], ['Jacksonville Jaguars', '30', 'JAX'],
    ['Kansas City Chiefs', '12', 'KC'], ['Las Vegas Raiders', '13', 'LV'], ['Los Angeles Chargers', '24', 'LAC'],
    ['Los Angeles Rams', '14', 'LAR'], ['Miami Dolphins', '15', 'MIA'], ['Minnesota Vikings', '16', 'MIN'],
    ['New England Patriots', '17', 'NE'], ['New Orleans Saints', '18', 'NO'], ['New York Giants', '19', 'NYG'],
    ['New York Jets', '20', 'NYJ'], ['Philadelphia Eagles', '21', 'PHI'], ['Pittsburgh Steelers', '23', 'PIT'],
    ['San Francisco 49ers', '25', 'SF'], ['Seattle Seahawks', '26', 'SEA'], ['Tampa Bay Buccaneers', '27', 'TB'],
    ['Tennessee Titans', '10', 'TEN'], ['Washington Commanders', '28', 'WSH'],
].map(([name, id, abbr]) => ({
    id,
    name,
    shortName: name.split(' ').slice(-1)[0],
    abbr,
    logo: `https://a.espncdn.com/i/teamlogos/nfl/500/${abbr.toLowerCase()}.png`,
}));

const NFL_STATIC_TEAM_MAP = Object.fromEntries(
    NFL_STATIC_TEAM_SEED.flatMap(t => [
        [t.name.toLowerCase().replace(/[^a-z0-9]/g, ''), t],
        [t.abbr.toLowerCase().replace(/[^a-z0-9]/g, ''), t],
    ])
);

// Immediately backfill global NFL logos/IDs so Weekly/Playoff/Watch Guide views never wait on 18 NFL fetches
NFL_STATIC_TEAM_SEED.forEach(t => {
    if (typeof teamLogos !== 'undefined' && !teamLogos[t.name]) teamLogos[t.name] = t.logo;
    if (typeof teamIds !== 'undefined' && !teamIds[t.name]) teamIds[t.name] = t.id;
});

let watchGuideStaticDirPromise = null;

function seedLocalTeamsDirectory(leagueId) {
    const existing = watchGuideTeamsDirectory[leagueId];
    if (Array.isArray(existing) && existing.length) {
        // Patch any previously seeded entries whose logos/IDs became available later
        existing.forEach(entry => {
            if (!entry.logo && typeof teamLogos !== 'undefined' && teamLogos[entry.name]) {
                entry.logo = teamLogos[entry.name];
            }
            if (!entry.logo && leagueId === 'NFL') {
                const nflMatch = NFL_STATIC_TEAM_MAP[normTeamToken(entry.name)];
                if (nflMatch) {
                    entry.logo = nflMatch.logo;
                    if (!entry.id) entry.id = nflMatch.id;
                    if (!entry.abbr) entry.abbr = nflMatch.abbr;
                }
            }
            if (!entry.id && typeof teamIds !== 'undefined' && teamIds[entry.name]) {
                entry.id = String(teamIds[entry.name]);
            }
        });
        return;
    }

    const seeded = [];
    if (leagueId === 'CFB' && typeof fbsSchools !== 'undefined') {
        fbsSchools.forEach(name => {
            seeded.push({
                id: (typeof teamIds !== 'undefined' && teamIds[name]) ? String(teamIds[name]) : '',
                name,
                shortName: name,
                abbr: name.slice(0, 4).toUpperCase(),
                logo: (typeof teamLogos !== 'undefined' && teamLogos[name]) ? teamLogos[name] : '',
            });
        });
    } else if (leagueId === 'NFL') {
        const sourceNames = (typeof nflTeams !== 'undefined' && Array.isArray(nflTeams.NFL) && nflTeams.NFL.length)
            ? nflTeams.NFL
            : NFL_STATIC_TEAM_SEED.map(t => t.name);
        sourceNames.forEach(name => {
            const nflMatch = NFL_STATIC_TEAM_MAP[normTeamToken(name)];
            const id = (typeof teamIds !== 'undefined' && teamIds[name]) ? String(teamIds[name]) : (nflMatch?.id || '');
            const abbr = nflMatch?.abbr || name.slice(0, 3).toUpperCase();
            const logo = (typeof teamLogos !== 'undefined' && teamLogos[name]) ? teamLogos[name] : (nflMatch?.logo || '');
            seeded.push({
                id,
                name,
                shortName: nflMatch?.shortName || name.split(' ').slice(-1)[0],
                abbr,
                logo,
            });
        });
    }
    if (seeded.length) watchGuideTeamsDirectory[leagueId] = seeded;
}

function mergeTeamsIntoDirectory(leagueId, teams) {
    seedLocalTeamsDirectory(leagueId);
    const list = watchGuideTeamsDirectory[leagueId] || [];
    const byId = new Map();
    const byName = new Map();

    const indexEntry = (entry) => {
        if (entry.id) byId.set(String(entry.id), entry);
        const nameKey = normTeamToken(entry.name);
        if (nameKey) byName.set(nameKey, entry);
    };
    list.forEach(indexEntry);

    (teams || []).forEach(t => {
        if (!t || !t.name || t.name === 'TBD') return;
        const idStr = t.id ? String(t.id) : '';
        const nameKey = normTeamToken(t.name);
        const prev = (idStr && byId.get(idStr)) || (nameKey && byName.get(nameKey));

        if (!prev) {
            const entry = {
                id: idStr,
                name: t.name,
                shortName: t.shortName || t.name,
                abbr: t.abbr || '',
                logo: t.logo || '',
            };
            list.push(entry);
            indexEntry(entry);
        } else {
            if (!prev.logo && t.logo) prev.logo = t.logo;
            if (!prev.id && idStr) prev.id = idStr;
            if (!prev.abbr && t.abbr) prev.abbr = t.abbr;
            if ((!prev.shortName || prev.shortName === prev.name) && t.shortName) prev.shortName = t.shortName;
            indexEntry(prev);
        }

        if ((leagueId === 'CFB' || leagueId === 'NFL') && t.logo && typeof teamLogos !== 'undefined' && !teamLogos[t.name]) {
            teamLogos[t.name] = t.logo;
        }
    });

    watchGuideTeamsDirectory[leagueId] = list.sort((a, b) => a.name.localeCompare(b.name));
}

function refreshPrefsTeamSearchUi(leagueId) {
    if (watchGuideSubTab !== 'prefs') return;
    const cfg = WATCH_GUIDE_LEAGUE_MAP[leagueId];
    if (!cfg) return;
    const inputEl = document.getElementById(`wg-team-input-${leagueId}`);
    if (inputEl) {
        const cnt = (watchGuideTeamsDirectory[leagueId] || []).length;
        inputEl.placeholder = `Search ${cnt ? cnt + ' ' : ''}${cfg.shortLabel} teams to add favorite...`;
        if (wgTeamSearchQueries[leagueId]) renderTeamAutocompleteResults(leagueId);
    }
}

async function ensureWatchGuideStaticDirectory() {
    if (watchGuideStaticDirPromise) return watchGuideStaticDirPromise;
    const storageKey = 'wg_static_dir_v2';

    watchGuideStaticDirPromise = (async () => {
        try {
            const cachedRaw = localStorage.getItem(storageKey);
            if (cachedRaw) {
                const parsed = JSON.parse(cachedRaw);
                if (parsed && (Date.now() - parsed.ts) < 86400000 && parsed.data && Array.isArray(parsed.data.CBASE) && parsed.data.CBASE.length > 50) {
                    WATCH_GUIDE_LEAGUES.forEach(l => {
                        if (Array.isArray(parsed.data[l.id])) {
                            mergeTeamsIntoDirectory(l.id, parsed.data[l.id]);
                            refreshPrefsTeamSearchUi(l.id);
                        }
                    });
                    return;
                }
            }
        } catch (e) {}

        try {
            const res = await fetch('data/watch_guide_teams.json?v=20261230');
            if (!res.ok) return;
            const data = await res.json();
            if (!data || typeof data !== 'object') return;
            WATCH_GUIDE_LEAGUES.forEach(l => {
                if (Array.isArray(data[l.id])) {
                    mergeTeamsIntoDirectory(l.id, data[l.id]);
                    refreshPrefsTeamSearchUi(l.id);
                }
            });
            try {
                localStorage.setItem(storageKey, JSON.stringify({ ts: Date.now(), data }));
            } catch (e) {}
        } catch (e) {}
    })();

    return watchGuideStaticDirPromise;
}

async function ensureLeagueTeamsDirectory(leagueId) {
    seedLocalTeamsDirectory(leagueId);
    refreshPrefsTeamSearchUi(leagueId);
    watchGuideTeamsLoading[leagueId] = true;
    try {
        await ensureWatchGuideStaticDirectory();
    } finally {
        watchGuideTeamsLoading[leagueId] = false;
    }
}

// ==========================================
// FAVORITE TEAM MATCHING & FILTERING
// ==========================================

function normTeamToken(val) {
    return String(val || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function isTeamInFavorites(teamObj, leagueId, prefs = watchGuidePrefs) {
    if (!teamObj) return -1;
    const favs = prefs?.favoriteTeams?.[leagueId] || [];
    if (!favs.length) return -1;
    const tId = teamObj.id ? String(teamObj.id) : '';
    const tNames = new Set([teamObj.name, teamObj.shortName, teamObj.abbr].map(normTeamToken).filter(Boolean));
    for (let i = 0; i < favs.length; i++) {
        const f = favs[i];
        if (tId && f.id && String(f.id) === tId) return i;
        const fNames = [f.name, f.shortName, f.abbr].map(normTeamToken).filter(Boolean);
        if (fNames.some(fn => tNames.has(fn))) return i;
    }
    return -1;
}

function getGameFavoriteMeta(game, prefs = watchGuidePrefs) {
    const homeIdx = isTeamInFavorites(game.home, game.league, prefs);
    const awayIdx = isTeamInFavorites(game.away, game.league, prefs);
    const homeFav = homeIdx !== -1;
    const awayFav = awayIdx !== -1;
    const favCount = (homeFav ? 1 : 0) + (awayFav ? 1 : 0);
    const bestFavIdx = favCount === 0
        ? -1
        : (homeFav && awayFav ? Math.min(homeIdx, awayIdx) : (homeFav ? homeIdx : awayIdx));
    return { isFavorite: favCount > 0, homeFav, awayFav, favCount, bestFavIdx };
}

function filterWatchGuideGames(events, prefs = watchGuidePrefs, options = {}) {
    const {
        respectLeagueMode = true,
        leagueFilter = 'ALL',
    } = options;

    return (events || []).reduce((acc, game) => {
        if (!game) return acc;
        if (leagueFilter !== 'ALL' && game.league !== leagueFilter) return acc;
        const allowedChannels = resolveEffectiveWatchGuideChannels(game.channels, prefs);
        if (!allowedChannels.length) return acc;
        if (respectLeagueMode) {
            const mode = prefs?.leagueMode?.[game.league] || 'all';
            if (mode === 'favorites' && !getGameFavoriteMeta(game, prefs).isFavorite) return acc;
            if (mode === 'favorites_playoffs' && !getGameFavoriteMeta(game, prefs).isFavorite && !game.isPlayoff) return acc;
        }
        acc.push(allowedChannels.length === (game.channels || []).length ? game : { ...game, channels: allowedChannels });
        return acc;
    }, []);
}

// ==========================================
// SWIMLANE INTERVAL PACKER (TV GRID)
// ==========================================

function packChannelSwimlanes(gamesOnChannel, dayStartMs, dayEndMs) {
    const totalMs = Math.max(1, dayEndMs - dayStartMs);
    const prepared = (gamesOnChannel || []).map(game => {
        const clampedStart = Math.max(dayStartMs, game.startMs);
        const clampedEnd = Math.min(dayEndMs, Math.max(clampedStart + 35 * 60000, game.endMs));
        // Reserve minimum 42-minute visual slot for collision avoidance so adjacent short bars stay legible
        const layoutEnd = Math.min(dayEndMs, Math.max(clampedEnd, clampedStart + 42 * 60000));
        const leftPct = ((clampedStart - dayStartMs) / totalMs) * 100;
        const widthPct = Math.max(2.6, ((clampedEnd - clampedStart) / totalMs) * 100);
        return {
            game,
            clampedStart,
            clampedEnd,
            layoutEnd,
            leftPct,
            widthPct: Math.min(100 - leftPct, widthPct),
        };
    }).sort((a, b) => a.clampedStart - b.clampedStart || a.game.league.localeCompare(b.game.league));

    const lanes = []; // each lane holds items; laneLastEnd tracks layoutEnd
    const laneLastEnd = [];

    prepared.forEach(item => {
        let placed = false;
        for (let i = 0; i < lanes.length; i++) {
            if (laneLastEnd[i] <= item.clampedStart) {
                lanes[i].push(item);
                laneLastEnd[i] = item.layoutEnd;
                placed = true;
                break;
            }
        }
        if (!placed) {
            lanes.push([item]);
            laneLastEnd.push(item.layoutEnd);
        }
    });

    return lanes;
}

// ==========================================
// DAILY WATCH GUIDE SCORING ENGINE
// ==========================================

function computeGameClosenessScore(game) {
    if (game.statusState === 'in') {
        const hasScores = game.home.score !== null && game.away.score !== null;
        if (!hasScores) return 50;
        const diff = Math.abs(game.home.score - game.away.score);
        const lowScoringSport = game.league === 'NHL' || game.league === 'MLB' || game.league === 'CBASE';
        let closeness = 15;
        if (lowScoringSport) {
            if (diff === 0) closeness = 85;
            else if (diff === 1) closeness = 78;
            else if (diff === 2) closeness = 58;
            else if (diff === 3) closeness = 36;
        } else {
            if (diff <= 3) closeness = 85;
            else if (diff <= 7) closeness = 66;
            else if (diff <= 12) closeness = 40;
        }
        const isLate = (
            (game.league === 'CFB' || game.league === 'NFL' || game.league === 'NBA') && game.period >= 4
        ) || (game.league === 'CBB' && game.period >= 2)
          || (game.league === 'NHL' && game.period >= 3)
          || ((game.league === 'MLB' || game.league === 'CBASE') && game.period >= 7);
        return isLate ? Math.min(99, closeness + 14) : closeness;
    }
    if (game.statusState === 'pre') {
        if (game.spread === null) return 10;
        const absSpread = Math.abs(game.spread);
        if (absSpread <= 3.5) return 45;
        if (absSpread <= 6.5) return 30;
        if (absSpread <= 10) return 18;
        return 8;
    }
    return 2;
}

function scoreGameForHour(game, hourStartMs, prefs = watchGuidePrefs, options = {}) {
    const { preferHourStart = true } = options;
    const favMeta = getGameFavoriteMeta(game, prefs);
    const leagueMode = prefs?.leagueMode?.[game.league] || 'all';
    const isEveryGameLeague = leagueMode === 'all';
    const priorityList = prefs?.leaguePriority || WATCH_GUIDE_LEAGUES.map(l => l.id);

    // 1. Top Priority Tier: Every-Game leagues and Playoff games in other leagues share the same top priority tier
    const isTopPriorityTier = isEveryGameLeague || Boolean(game.isPlayoff);
    const priorityTierScore = isTopPriorityTier ? 50000000 : 0;
    // Intra-league tiebreaker so playoff games outrank regular-season games within the same league
    const playoffIntraLeagueBonus = game.isPlayoff ? (game.playoffTier >= 2 ? 60000 : 50000) : 0;

    // 2. Favorite Team Tier (Tie-breaker inside Priority Tier; #1 among non-priority regular-season games)
    let favScore = 0;
    if (favMeta.favCount === 2) favScore = 2000000;
    else if (favMeta.favCount === 1) favScore = 1000000;
    if (favMeta.isFavorite) {
        favScore += Math.max(0, 500 - favMeta.bestFavIdx * 10);
    }

    // 3. League Priority Tier (Strictly ordered 1..7, each step = 100,000)
    const pIdx = priorityList.indexOf(game.league);
    const leagueScore = pIdx === -1 ? 0 : (priorityList.length - pIdx) * 100000;

    // 4. Ranked Matchups Tier (Strictly dominates Live Closeness)
    let rankedScore = 0;
    if (game.home.rank) rankedScore += (27 - game.home.rank) * 120;
    if (game.away.rank) rankedScore += (27 - game.away.rank) * 120;
    if (game.home.rank && game.away.rank) rankedScore += 2500;
    if (!game.home.rank && !game.away.rank) {
        const topChannels = new Set(['ABC', 'CBS', 'NBC', 'FOX', 'ESPN', 'TNT']);
        if (game.channels.some(c => topChannels.has(c))) rankedScore += 150;
        else if (game.channels.some(c => getChannelTierAndSort(c).tier <= 2)) rankedScore += 80;
        if (game.headline) rankedScore += 60;
    }

    // 5. Live Closeness / Pregame Tight Spread (0..99)
    const closenessScore = computeGameClosenessScore(game);

    const startsInThisHour = (preferHourStart && game.startMs >= hourStartMs && game.startMs < (hourStartMs + 3600000)) ? 0.5 : 0;

    const totalScore = priorityTierScore + favScore + leagueScore + playoffIntraLeagueBonus + rankedScore + closenessScore + startsInThisHour;

    const reasons = [];
    if (game.isPlayoff) reasons.push(game.playoffTier >= 2 ? '🏆 Playoff Game' : '🏆 Postseason Bowl');
    else if (isEveryGameLeague) reasons.push(`📺 Every-Game Priority (${game.league})`);
    if (favMeta.favCount === 2) reasons.push('★ Both Favorite Teams');
    else if (favMeta.homeFav) reasons.push(`★ Favorite: ${game.home.shortName}`);
    else if (favMeta.awayFav) reasons.push(`★ Favorite: ${game.away.shortName}`);

    if (pIdx !== -1 && pIdx <= 1) reasons.push(`#${pIdx + 1} League (${game.league})`);
    if (game.home.rank && game.away.rank) reasons.push(`Ranked #${game.away.rank} vs #${game.home.rank}`);
    else if (game.home.rank || game.away.rank) reasons.push(`Top 25 (#${game.home.rank || game.away.rank})`);
    if (game.statusState === 'in' && game.home.score !== null && game.away.score !== null) {
        const diff = Math.abs(game.home.score - game.away.score);
        reasons.push(diff === 0 ? 'Tied Live' : `Live (${diff} ${game.league === 'NHL' ? 'goal' : game.league === 'MLB' || game.league === 'CBASE' ? 'run' : 'pt'} margin)`);
    } else if (game.spread !== null && Math.abs(game.spread) <= 4.5) {
        reasons.push(`Tight Line (${game.spread > 0 ? '+' : ''}${game.spread})`);
    }
    if (!reasons.length) reasons.push(`${game.league} • ${game.channels[0]}`);

    return {
        game,
        favMeta,
        isPlayoffPick: Boolean(game.isPlayoff),
        isEveryGamePriority: isEveryGameLeague,
        isPriorityPick: isTopPriorityTier,
        totalScore,
        breakdown: {
            priorityTierScore,
            favScore,
            leagueScore,
            rankedScore,
            closenessScore,
        },
        reasons,
    };
}

function buildDailyWatchGuide(events, dayStartMs, prefs = watchGuidePrefs, options = {}) {
    const { includeAllLeagues = false, pinnedOverrides = {} } = options;
    const eligible = filterWatchGuideGames(events, prefs, {
        respectLeagueMode: !includeAllLeagues,
        leagueFilter: 'ALL',
    });

    const hours = [];
    for (let h = 0; h < 24; h++) {
        const hourStartMs = dayStartMs + h * 3600000;
        const hourEndMs = hourStartMs + 3600000;
        const activeInHour = eligible.filter(g => g.endMs > hourStartMs && g.startMs < hourEndMs);
        const scored = activeInHour
            .map(g => scoreGameForHour(g, hourStartMs, prefs, { preferHourStart: false }))
            .sort((a, b) => b.totalScore - a.totalScore || a.game.startMs - b.game.startMs || a.game.uid.localeCompare(b.game.uid));

        let topPick = scored[0] || null;
        let isPinned = false;
        const pinUid = pinnedOverrides[h];
        if (pinUid && scored.length) {
            const found = scored.find(s => s.game.uid === pinUid);
            if (found) {
                topPick = found;
                isPinned = true;
            }
        }

        hours.push({
            hourIndex: h,
            hourStartMs,
            hourEndMs,
            topPick,
            isPinned,
            alternatives: scored.filter(s => !topPick || s.game.uid !== topPick.game.uid),
            totalGames: scored.length,
        });
    }
    return hours;
}

function condenseDailyWatchGuide(guideHours) {
    const blocks = [];
    (guideHours || []).forEach(slot => {
        if (!slot || !slot.topPick) return; // Hide zero-game hours
        const signature = `${slot.topPick.game.uid}|${slot.isPinned ? 1 : 0}`;
        const last = blocks[blocks.length - 1];

        if (last && last.endHourIndex === slot.hourIndex && last.signature === signature) {
            last.endHourIndex = slot.hourIndex + 1;
            last.endMs = slot.hourEndMs;
            last.hourCount += 1;
            const seenAlt = new Set(last.alternatives.map(a => a.game.uid));
            slot.alternatives.forEach(alt => {
                if (!seenAlt.has(alt.game.uid)) {
                    seenAlt.add(alt.game.uid);
                    last.alternatives.push(alt);
                }
            });
            last.alternatives.sort((a, b) => b.totalScore - a.totalScore || a.game.startMs - b.game.startMs || a.game.uid.localeCompare(b.game.uid));
        } else {
            blocks.push({
                startHourIndex: slot.hourIndex,
                endHourIndex: slot.hourIndex + 1,
                hourCount: 1,
                startMs: slot.hourStartMs,
                endMs: slot.hourEndMs,
                topPick: slot.topPick,
                isPinned: Boolean(slot.isPinned),
                alternatives: [...slot.alternatives],
                signature,
            });
        }
    });
    return blocks;
}

function allPairsOverlapInTime(gamesList) {
    const list = (gamesList || []).filter(Boolean);
    for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
            const a = list[i];
            const b = list[j];
            if (Math.min(a.endMs, b.endMs) <= Math.max(a.startMs, b.startMs)) {
                return false;
            }
        }
    }
    return true;
}

function getGameTeamTokens(game) {
    const tokens = new Set();
    [game?.home, game?.away].forEach(tm => {
        if (!tm) return;
        if (tm.id) tokens.add(`id:${tm.id}`);
        const n = normTeamToken(tm.name || tm.shortName);
        if (n) tokens.add(`nm:${n}`);
    });
    return tokens;
}

function canGamesShareQuadBox(gamesList) {
    const list = (gamesList || []).filter(Boolean);
    if (list.length <= 1) return true;

    // 1. Same team in the same league cannot simultaneously occupy two boxes of one Quad Box
    for (let i = 0; i < list.length; i++) {
        const ti = getGameTeamTokens(list[i]);
        for (let j = i + 1; j < list.length; j++) {
            if (list[i].league !== list[j].league) continue;
            const tj = getGameTeamTokens(list[j]);
            for (const tok of ti) {
                if (tj.has(tok)) return false;
            }
        }
    }

    // 2. Exclusive linear TV networks (e.g. ESPN, CBS, ABC, FOX) can only air 1 game at a time;
    //    only games with a conflict-free channel assignment can share a Quad Box
    const usedLinearChannels = new Set();
    function canAssign(idx) {
        if (idx >= list.length) return true;
        const channels = Array.isArray(list[idx].channels) ? list[idx].channels : [];
        if (!channels.length) return true;
        if (channels.some(ch => STREAMING_CHANNELS.has(ch))) return canAssign(idx + 1);
        for (let k = 0; k < channels.length; k++) {
            const ch = channels[k];
            if (usedLinearChannels.has(ch)) continue;
            usedLinearChannels.add(ch);
            if (canAssign(idx + 1)) return true;
            usedLinearChannels.delete(ch);
        }
        return false;
    }

    return canAssign(0);
}

function selectCompatibleQuadGames(scoredList, limit = 4, initialGames = []) {
    const picked = [];
    const baseGames = (initialGames || []).map(p => p?.game || p).filter(Boolean);
    for (let k = 0; k < scoredList.length && picked.length < limit; k++) {
        const cand = scoredList[k];
        if (canGamesShareQuadBox([...baseGames, ...picked.map(p => p.game), cand.game])) {
            picked.push(cand);
        }
    }
    return picked;
}

function computeQuadBoxPass(clampedGames, prefs) {
    const boundariesSet = new Set();
    clampedGames.forEach(item => {
        boundariesSet.add(item.s);
        boundariesSet.add(item.e);
    });

    const boundaries = Array.from(boundariesSet).sort((a, b) => a - b);
    const blocks = [];

    for (let i = 0; i < boundaries.length - 1; i++) {
        const tStart = boundaries[i];
        const tEnd = boundaries[i + 1];
        if (tEnd <= tStart) continue;

        const activeInSpan = clampedGames
            .filter(item => item.s < tEnd && item.e > tStart)
            .map(item => item.game);
        if (!activeInSpan.length) continue; // Hide zero-game periods

        const scored = activeInSpan
            .map(g => scoreGameForHour(g, tStart, prefs, { preferHourStart: false }))
            .sort((a, b) => b.totalScore - a.totalScore || a.game.startMs - b.game.startMs || a.game.uid.localeCompare(b.game.uid));

        const topGames = selectCompatibleQuadGames(scored, 4);
        const signature = topGames.map(item => item.game.uid).join('|');
        const last = blocks[blocks.length - 1];

        if (last && last.endMs === tStart && last.signature === signature) {
            last.endMs = tEnd;
            last.durationMin = Math.round((last.endMs - last.startMs) / 60000);
            last.totalActiveCount = Math.max(last.totalActiveCount, scored.length);
        } else {
            blocks.push({
                startMs: tStart,
                endMs: tEnd,
                durationMin: Math.round((tEnd - tStart) / 60000),
                games: topGames,
                totalActiveCount: scored.length,
                signature,
            });
        }
    }

    const ongoingStint = new Map();
    const maxStintMsByUid = new Map();
    const totalMsByUid = new Map();

    blocks.forEach(blk => {
        const activeUids = new Set(blk.games.map(item => item.game.uid));
        for (const [uid, stint] of ongoingStint.entries()) {
            if (!activeUids.has(uid) || stint.endMs !== blk.startMs) {
                ongoingStint.delete(uid);
            }
        }
        activeUids.forEach(uid => {
            const span = blk.endMs - blk.startMs;
            totalMsByUid.set(uid, (totalMsByUid.get(uid) || 0) + span);
            const cur = ongoingStint.get(uid);
            const nextStint = (cur && cur.endMs === blk.startMs)
                ? { startMs: cur.startMs, endMs: blk.endMs }
                : { startMs: blk.startMs, endMs: blk.endMs };
            ongoingStint.set(uid, nextStint);
            const stintLen = nextStint.endMs - nextStint.startMs;
            if (stintLen > (maxStintMsByUid.get(uid) || 0)) {
                maxStintMsByUid.set(uid, stintLen);
            }
        });
    });

    return { blocks, maxStintMsByUid, totalMsByUid };
}

function buildQuadBoxSchedule(events, dayStartMs, prefs = watchGuidePrefs, options = {}) {
    const {
        includeAllLeagues = false,
        dayEndMs = dayStartMs + 24 * 3600000,
        minDurationMin = 60,
    } = options;
    const eligible = filterWatchGuideGames(events, prefs, {
        respectLeagueMode: !includeAllLeagues,
        leagueFilter: 'ALL',
    });
    const removedSet = new Set(Array.isArray(prefs?.quadRemovedUids) ? prefs.quadRemovedUids : []);

    let remaining = [];
    eligible.forEach(g => {
        if (removedSet.has(g.uid)) return;
        const s = Math.max(dayStartMs, g.startMs);
        const e = Math.min(dayEndMs, g.endMs);
        if (e > s) remaining.push({ game: g, s, e });
    });

    const minStintMs = Math.max(0, Number(minDurationMin) || 0) * 60000;
    let pass = computeQuadBoxPass(remaining, prefs);

    // Exclude any game that never holds a Quad Box slot continuously for at least 1 hour, eliminating impossible/shortest first
    while (minStintMs > 0 && remaining.length) {
        const shortUids = [];
        for (const [uid, maxMs] of pass.maxStintMsByUid.entries()) {
            if (maxMs < minStintMs) shortUids.push(uid);
        }
        if (!shortUids.length) break;

        let pickUid = shortUids[0];
        if (shortUids.length > 1) {
            const safeSet = new Set(remaining.map(i => i.game.uid).filter(uid => (pass.maxStintMsByUid.get(uid) || 0) >= minStintMs));
            const safeItems = remaining.filter(i => safeSet.has(i.game.uid));
            let bestRank = null;
            shortUids.forEach(uid => {
                const maxMs = pass.maxStintMsByUid.get(uid) || 0;
                const totMs = pass.totalMsByUid.get(uid) || 0;
                const candItem = remaining.find(i => i.game.uid === uid);
                const soloPass = candItem ? computeQuadBoxPass([...safeItems, candItem], prefs) : null;
                const soloMax = soloPass ? (soloPass.maxStintMsByUid.get(uid) || 0) : 0;
                const impossible = soloMax < minStintMs ? 0 : 1; // 0 = eliminate impossible-to-reach-1h games first
                const rank = [impossible, maxMs, totMs, uid];
                if (!bestRank
                    || rank[0] < bestRank[0]
                    || (rank[0] === bestRank[0] && (rank[1] < bestRank[1]
                        || (rank[1] === bestRank[1] && (rank[2] < bestRank[2] || (rank[2] === bestRank[2] && rank[3] < bestRank[3])))))) {
                    bestRank = rank;
                    pickUid = uid;
                }
            });
        }

        remaining = remaining.filter(item => item.game.uid !== pickUid);
        pass = computeQuadBoxPass(remaining, prefs);
    }

    // Overlay user's manually added games ONLY into open slots (< 4 preferred games) for their own duration.
    // Whenever preferred games fill all 4 slots, manually added games are automatically dropped from those windows.
    const addedSet = new Set(Array.isArray(prefs?.quadAddedUids) ? prefs.quadAddedUids : []);
    let rawBlocks = pass.blocks;

    if (addedSet.size) {
        const prefUidSet = new Set(remaining.map(i => i.game.uid));
        const watchable = filterWatchGuideGames(events, prefs, {
            respectLeagueMode: false,
            leagueFilter: 'ALL',
        });
        const manualItems = [];
        watchable.forEach(g => {
            if (!addedSet.has(g.uid) || prefUidSet.has(g.uid)) return;
            const s = Math.max(dayStartMs, g.startMs);
            const e = Math.min(dayEndMs, g.endMs);
            if (e > s) manualItems.push({ game: g, s, e });
        });

        if (manualItems.length) {
            const combinedBoundsSet = new Set();
            remaining.forEach(item => { combinedBoundsSet.add(item.s); combinedBoundsSet.add(item.e); });
            manualItems.forEach(item => { combinedBoundsSet.add(item.s); combinedBoundsSet.add(item.e); });
            const combinedBounds = Array.from(combinedBoundsSet).sort((a, b) => a - b);
            const mergedBlocks = [];

            for (let i = 0; i < combinedBounds.length - 1; i++) {
                const tStart = combinedBounds[i];
                const tEnd = combinedBounds[i + 1];
                if (tEnd <= tStart) continue;

                const activePref = remaining
                    .filter(item => item.s < tEnd && item.e > tStart)
                    .map(item => item.game);
                const scoredPref = activePref
                    .map(g => scoreGameForHour(g, tStart, prefs, { preferHourStart: false }))
                    .sort((a, b) => b.totalScore - a.totalScore || a.game.startMs - b.game.startMs || a.game.uid.localeCompare(b.game.uid));
                const prefTop = selectCompatibleQuadGames(scoredPref, 4);

                const openSlots = Math.max(0, 4 - prefTop.length);
                let manualFill = [];
                if (openSlots > 0) {
                    const prefTopUids = new Set(prefTop.map(p => p.game.uid));
                    const manualCandidates = manualItems
                        .filter(item => item.s < tEnd && item.e > tStart && !prefTopUids.has(item.game.uid))
                        .map(item => ({ ...scoreExtraGameForQuadSlot(item.game, tStart, prefs), isManualAdd: true }))
                        .sort((a, b) => b.totalScore - a.totalScore || b.matchupScore - a.matchupScore || a.game.startMs - b.game.startMs || a.game.uid.localeCompare(b.game.uid));
                    manualFill = selectCompatibleQuadGames(manualCandidates, openSlots, prefTop);
                }

                const topGames = [...prefTop, ...manualFill];
                if (!topGames.length) continue;

                const signature = topGames.map(item => item.game.uid).join('|');
                const last = mergedBlocks[mergedBlocks.length - 1];
                if (last && last.endMs === tStart && last.signature === signature) {
                    last.endMs = tEnd;
                    last.durationMin = Math.round((last.endMs - last.startMs) / 60000);
                    last.totalActiveCount = Math.max(last.totalActiveCount, scoredPref.length + manualFill.length);
                } else {
                    mergedBlocks.push({
                        startMs: tStart,
                        endMs: tEnd,
                        durationMin: Math.round((tEnd - tStart) / 60000),
                        games: topGames,
                        totalActiveCount: scoredPref.length + manualFill.length,
                        signature,
                    });
                }
            }
            rawBlocks = mergedBlocks;
        }
    }

    return consolidateQuadBoxBlocks(rawBlocks, events, prefs);
}

function consolidateQuadBoxBlocks(blocks, events, prefs = watchGuidePrefs) {
    if (!Array.isArray(blocks) || blocks.length <= 1) return blocks || [];

    const consolidated = [{ ...blocks[0], games: [...blocks[0].games] }];

    for (let i = 1; i < blocks.length; i++) {
        const cur = consolidated[consolidated.length - 1];
        const next = blocks[i];

        if (cur.endMs !== next.startMs) {
            consolidated.push({ ...next, games: [...next.games] });
            continue;
        }

        const curUids = new Set(cur.games.map(g => g.game.uid));
        const nextUids = new Set(next.games.map(g => g.game.uid));

        // Do not stretch manually added games outside their own active duration
        const curManual = cur.games.filter(g => g.isManualAdd).map(g => g.game.uid).sort().join(',');
        const nextManual = next.games.filter(g => g.isManualAdd).map(g => g.game.uid).sort().join(',');
        if (curManual !== nextManual) {
            consolidated.push({ ...next, games: [...next.games] });
            continue;
        }

        const sharesGame = next.games.some(g => curUids.has(g.game.uid));
        if (!sharesGame) {
            consolidated.push({ ...next, games: [...next.games] });
            continue;
        }

        const unionMap = new Map();
        cur.games.forEach(g => unionMap.set(g.game.uid, g));
        next.games.forEach(g => {
            if (!unionMap.has(g.game.uid)) unionMap.set(g.game.uid, g);
        });
        const combinedGames = Array.from(unionMap.values());

        if (combinedGames.length > 4) {
            consolidated.push({ ...next, games: [...next.games] });
            continue;
        }

        // Never combine non-overlapping games or games sharing an exclusive linear network / team into one Quad Box
        const combinedGameObjs = combinedGames.map(g => g.game);
        if (!allPairsOverlapInTime(combinedGameObjs) || !canGamesShareQuadBox(combinedGameObjs)) {
            consolidated.push({ ...next, games: [...next.games] });
            continue;
        }

        // If cur was full with 4 games and a game finished in next, keep the split when another game could fill the freed slot
        const droppedFromCur = cur.games.some(g => !nextUids.has(g.game.uid));
        if (cur.games.length === 4 && droppedFromCur) {
            const extrasInNext = getQuadBoxOtherGamesForWindow(next.startMs, next.endMs, next.games, events, prefs);
            if (extrasInNext.length > 0) {
                consolidated.push({ ...next, games: [...next.games] });
                continue;
            }
        }

        cur.endMs = next.endMs;
        cur.durationMin = Math.round((cur.endMs - cur.startMs) / 60000);
        cur.games = combinedGames.sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0) || a.game.startMs - b.game.startMs || a.game.uid.localeCompare(b.game.uid));
        cur.totalActiveCount = Math.max(cur.totalActiveCount || 0, next.totalActiveCount || 0, cur.games.length);
        cur.signature = cur.games.map(g => g.game.uid).join('|');
    }

    return consolidated;
}

// ==========================================
// MAIN RENDERING & UI SHELL
// ==========================================

function setWatchGuideSubTab(sub, skipRender = false) {
    watchGuideSubTab = ['grid', 'daily', 'quad', 'prefs'].includes(sub) ? sub : 'grid';
    if (!skipRender) renderWatchGuideView();
}

function syncWatchGuideHeaderControls() {
    const dateInput = document.getElementById('wg-date-input');
    if (dateInput && watchGuideSelectedDate && dateInput.value !== watchGuideSelectedDate) {
        dateInput.value = watchGuideSelectedDate;
    }
    const countBadge = document.getElementById('wg-games-count-badge');
    if (countBadge) {
        countBadge.textContent = `${watchGuideLoadedEvents.length} Games`;
    }
}

function changeWatchGuideDate(deltaOrValue) {
    const tz = getActiveWatchGuideTimeZone();
    if (deltaOrValue === 'today') {
        watchGuideSelectedDate = formatDateInTimeZone(new Date(), tz);
    } else if (typeof deltaOrValue === 'number') {
        const base = watchGuideSelectedDate || formatDateInTimeZone(new Date(), tz);
        watchGuideSelectedDate = shiftDateString(base, deltaOrValue);
    } else if (typeof deltaOrValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(deltaOrValue)) {
        watchGuideSelectedDate = deltaOrValue;
    }
    syncWatchGuideHeaderControls();
    wgDailyPinnedOverrides = {};
    fetchAllLeaguesForSelectedDate(false);
}

function scrollWatchGuideGridToHour(hour24) {
    const scroller = document.getElementById('wg-grid-scroller');
    if (!scroller) return;
    const isMobile = window.innerWidth <= 640;
    const hrWidth = isMobile ? 112 : 132;
    const targetLeft = Math.max(0, (hour24 - 0.5) * hrWidth);
    scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
}

function renderWatchGuideView() {
    ensureWatchGuideUserSync();
    const root = document.getElementById('section-watchguide');
    if (!root) return;

    const tz = getActiveWatchGuideTimeZone();
    if (!watchGuideSelectedDate) {
        watchGuideSelectedDate = formatDateInTimeZone(new Date(), tz);
    }

    const totalFavs = WATCH_GUIDE_LEAGUES.reduce((sum, l) => sum + (watchGuidePrefs.favoriteTeams[l.id]?.length || 0), 0);
    const filteredLeagues = WATCH_GUIDE_LEAGUES.filter(l => watchGuidePrefs.leagueMode[l.id] !== 'all').length;
    const disabledStreaming = STREAMING_SERVICE_OPTIONS.filter(s => watchGuidePrefs.streamingServices?.[s] === false).length;

    root.innerHTML = `
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white shadow-sm">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <p class="text-[10px] font-bold uppercase tracking-widest text-purple-400">7-League National, Streaming &amp; Atlanta Regional Schedule</p>
                    <h2 class="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                        <span>Sports Watch Guide</span>
                        <span id="wg-games-count-badge" class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">${watchGuideLoadedEvents.length} Games</span>
                    </h2>
                    <p class="text-xs text-slate-400 mt-0.5">${totalFavs} favorite team${totalFavs === 1 ? '' : 's'} saved • ${filteredLeagues} filtered league${filteredLeagues === 1 ? '' : 's'}${disabledStreaming ? ` • ${disabledStreaming} streaming service${disabledStreaming === 1 ? '' : 's'} hidden` : ' • All streaming enabled'}</p>
                </div>

                <!-- Sub-Tab Navigation -->
                <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    <button id="wg-subnav-grid" type="button" onclick="setWatchGuideSubTab('grid')" class="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold text-xs transition-all whitespace-nowrap cursor-pointer active:scale-[0.98] ${watchGuideSubTab === 'grid' ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'}">
                        <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i> TV Grid
                    </button>
                    <button id="wg-subnav-quad" type="button" onclick="setWatchGuideSubTab('quad')" class="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold text-xs transition-all whitespace-nowrap cursor-pointer active:scale-[0.98] ${watchGuideSubTab === 'quad' ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'}">
                        <i data-lucide="grid-2x2" class="w-3.5 h-3.5"></i> Your Quad Box
                    </button>
                    <button id="wg-subnav-daily" type="button" onclick="setWatchGuideSubTab('daily')" class="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold text-xs transition-all whitespace-nowrap cursor-pointer active:scale-[0.98] ${watchGuideSubTab === 'daily' ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'}">
                        <i data-lucide="sparkles" class="w-3.5 h-3.5"></i> Daily Watch Guide
                    </button>
                    <button id="wg-subnav-prefs" type="button" onclick="setWatchGuideSubTab('prefs')" class="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold text-xs transition-all whitespace-nowrap cursor-pointer active:scale-[0.98] ${watchGuideSubTab === 'prefs' ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'}">
                        <i data-lucide="sliders-horizontal" class="w-3.5 h-3.5"></i> My Teams &amp; Preferences
                    </button>
                </div>
            </div>

            <!-- Date & Refresh Bar -->
            <div class="mt-4 pt-3.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" onclick="changeWatchGuideDate(-1)" aria-label="Previous day" class="min-h-[44px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs cursor-pointer flex items-center gap-1">
                        <i data-lucide="chevron-left" class="w-4 h-4"></i> Prev
                    </button>
                    <input type="date" id="wg-date-input" value="${wgEscape(watchGuideSelectedDate)}" onchange="changeWatchGuideDate(this.value)" class="min-h-[44px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <button type="button" onclick="changeWatchGuideDate(1)" aria-label="Next day" class="min-h-[44px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs cursor-pointer flex items-center gap-1">
                        Next <i data-lucide="chevron-right" class="w-4 h-4"></i>
                    </button>
                    <button type="button" onclick="changeWatchGuideDate('today')" class="min-h-[44px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-purple-300 font-bold text-xs cursor-pointer">
                        Today
                    </button>
                </div>

                <div class="flex items-center gap-2 flex-wrap">
                    <button type="button" onclick="fetchAllLeaguesForSelectedDate(true)" class="min-h-[44px] px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95">
                        <i data-lucide="refresh-cw" class="w-3.5 h-3.5 ${watchGuideLoading ? 'animate-spin' : ''}"></i> Refresh ESPN
                    </button>
                </div>
            </div>
        </div>

        <div id="watchguide-subview"></div>
    `;

    // Kick off initial fetch if we haven't loaded yet
    if (!watchGuideLoadedEvents.length && !watchGuideLoading && !watchGuideError) {
        fetchAllLeaguesForSelectedDate(false);
    } else {
        renderWatchGuideActiveSubTab();
    }

    // Preload team directories in background when user opens Watch Guide
    WATCH_GUIDE_LEAGUES.forEach(l => ensureLeagueTeamsDirectory(l.id));
    renderIcons();
}

function renderWatchGuideActiveSubTab() {
    syncWatchGuideHeaderControls();
    const container = document.getElementById('watchguide-subview');
    if (!container) return;

    if (watchGuideSubTab === 'grid') renderWatchGuideGrid(container);
    else if (watchGuideSubTab === 'daily') renderDailyWatchGuide(container);
    else if (watchGuideSubTab === 'quad') renderQuadBoxView(container);
    else renderWatchGuidePrefs(container);

    renderIcons();
}

// ==========================================
// FEATURE 1 UI: CHANNEL x HOUR TV GRID
// ==========================================

function renderWatchGuideGridBody(gridBodyEl, shouldAutoScroll = false) {
    if (!gridBodyEl) return;
    const tz = getActiveWatchGuideTimeZone();
    const { dayStartMs, dayEndMs } = getDayWindowBounds(watchGuideSelectedDate, tz);

    const filteredGames = filterWatchGuideGames(watchGuideLoadedEvents, watchGuidePrefs, {
        respectLeagueMode: !wgGridPreviewAll,
        leagueFilter: wgGridLeagueFilter,
    });

    // Map each game onto its deduplicated effective stations (no regional duplicate when national)
    const channelBuckets = new Map();
    filteredGames.forEach(game => {
        resolveEffectiveWatchGuideChannels(game.channels, watchGuidePrefs).forEach(ch => {
            if (!channelBuckets.has(ch)) channelBuckets.set(ch, []);
            channelBuckets.get(ch).push(game);
        });
    });

    const query = wgGridChannelQuery.trim().toLowerCase();
    const sortedChannels = sortChannels(Array.from(channelBuckets.keys()))
        .filter(ch => !query || ch.toLowerCase().includes(query));

    const todayStr = formatDateInTimeZone(new Date(), tz);
    const nowMs = Date.now();
    const isToday = watchGuideSelectedDate === todayStr && nowMs >= dayStartMs && nowMs < dayEndMs;
    const nowPct = isToday ? ((nowMs - dayStartMs) / (dayEndMs - dayStartMs)) * 100 : null;
    const currentHourNum = isToday ? Math.floor((nowMs - dayStartMs) / 3600000) : 19;

    if (!sortedChannels.length) {
        gridBodyEl.innerHTML = `
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-white">
                <div class="w-11 h-11 rounded-full bg-slate-800 text-purple-400 flex items-center justify-center mx-auto mb-3">
                    <i data-lucide="tv" class="w-5 h-5"></i>
                </div>
                <h3 class="text-base font-black text-white">No Matching Games on This View</h3>
                <p class="text-xs text-slate-400 mt-1 max-w-md mx-auto">Try switching to "Show Every Game", changing the date, or adding favorite teams under My Teams &amp; Preferences.</p>
                <div class="mt-4 flex justify-center gap-2 flex-wrap">
                    <button type="button" onclick="wgGridPreviewAll=true; wgGridLeagueFilter='ALL'; wgGridChannelQuery=''; renderWatchGuideActiveSubTab();" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer">Show All Games Today</button>
                    <button type="button" onclick="setWatchGuideSubTab('prefs')" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 cursor-pointer">Edit Favorite Teams</button>
                </div>
            </div>
        `;
        return;
    }

    const hourHeadersHtml = Array.from({ length: 24 }, (_, h) => {
        const isCur = isToday && h === currentHourNum;
        return `
            <div style="width: var(--wg-hr-w); min-width: var(--wg-hr-w);" class="px-2 py-2.5 border-r border-slate-800 text-left shrink-0 ${isCur ? 'bg-purple-950/60 text-purple-300' : 'text-slate-300'}">
                <div class="text-[11px] font-black tracking-wide uppercase">${formatHourLabel(h)}</div>
            </div>
        `;
    }).join('');

    const rowsHtml = sortedChannels.map(channel => {
        const gamesOnCh = channelBuckets.get(channel) || [];
        const lanes = packChannelSwimlanes(gamesOnCh, dayStartMs, dayEndMs);
        const tierInfo = getChannelTierAndSort(channel);

        const lanesHtml = lanes.map(laneItems => {
            const blocksHtml = laneItems.map(item => {
                const g = item.game;
                const cfg = WATCH_GUIDE_LEAGUE_MAP[g.league];
                const favMeta = getGameFavoriteMeta(g, watchGuidePrefs);
                const startText = formatTimeShortInZone(g.startMs, tz);

                const awayScoreStr = g.away.score !== null && g.statusState !== 'pre' ? ` ${g.away.score}` : '';
                const homeScoreStr = g.home.score !== null && g.statusState !== 'pre' ? ` ${g.home.score}` : '';
                const awayLabel = `${g.away.rank ? `#${g.away.rank} ` : ''}${g.away.shortName}${awayScoreStr}`;
                const homeLabel = `${g.home.rank ? `#${g.home.rank} ` : ''}${g.home.shortName}${homeScoreStr}`;

                const statusTag = g.statusState === 'in'
                    ? `<span class="text-[9px] font-black text-rose-300">LIVE</span>`
                    : (g.statusState === 'post' ? `<span class="text-[9px] font-bold text-slate-400">FINAL</span>` : `<span class="text-[9px] font-semibold text-slate-300">${startText}</span>`);

                const isPlayoffHighlighted = Boolean(g.isPlayoff);
                const bgStyle = favMeta.isFavorite
                    ? 'background: linear-gradient(135deg, rgba(124,58,237,0.42), rgba(245,158,11,0.24)); border: 1px solid rgba(245,158,11,0.8);'
                    : (isPlayoffHighlighted
                        ? 'background: linear-gradient(135deg, rgba(16,185,129,0.22), rgba(30,41,59,0.95)); border: 1px solid rgba(16,185,129,0.65); border-left: 4px solid #10B981;'
                        : `background-color: rgba(30, 41, 59, 0.92); border: 1px solid rgba(71, 85, 105, 0.7); border-left: 4px solid ${cfg?.accentColor || '#7C3AED'};`);

                return `
                    <button type="button"
                        onclick="openWatchGuideGameModal('${g.uid}')"
                        style="left: ${item.leftPct.toFixed(4)}%; width: ${item.widthPct.toFixed(4)}%; ${bgStyle}"
                        class="wg-game-block text-left flex flex-col justify-between ${favMeta.isFavorite ? 'wg-fav-block' : ''}"
                        title="${wgEscape(g.away.name)} @ ${wgEscape(g.home.name)} (${wgEscape(channel)})">
                        <div class="flex items-center justify-between gap-1 min-w-0">
                            <span class="inline-flex items-center gap-1 min-w-0">
                                <span class="text-[9px] font-black uppercase px-1 py-0.2 rounded ${cfg?.badgeClass || 'bg-slate-700 text-slate-200'} shrink-0">${g.league}</span>
                                ${g.isPlayoff ? `<span class="text-[9px] font-black uppercase px-1 rounded bg-emerald-500/20 text-emerald-300 shrink-0">${g.playoffTier >= 2 ? 'POFF' : 'BOWL'}</span>` : ''}
                                ${favMeta.isFavorite ? '<span class="text-[10px] text-amber-300 shrink-0" title="Favorite Team">★</span>' : ''}
                            </span>
                            ${statusTag}
                        </div>
                        <div class="flex items-center gap-1 text-[11px] font-extrabold text-white truncate leading-tight">
                            ${g.away.logo ? `<img src="${g.away.logo}" alt="" class="w-3.5 h-3.5 object-contain shrink-0">` : ''}
                            <span class="truncate">${wgEscape(awayLabel)}</span>
                            <span class="text-slate-400 font-semibold shrink-0">@</span>
                            ${g.home.logo ? `<img src="${g.home.logo}" alt="" class="w-3.5 h-3.5 object-contain shrink-0">` : ''}
                            <span class="truncate">${wgEscape(homeLabel)}</span>
                        </div>
                    </button>
                `;
            }).join('');

            return `
                <div class="wg-lane-row wg-timeline-tracks">
                    ${nowPct !== null ? `<div class="wg-now-line" style="left: ${nowPct.toFixed(4)}%;"></div>` : ''}
                    ${blocksHtml}
                </div>
            `;
        }).join('');

        return `
            <div class="flex border-b border-slate-800 bg-slate-950/80">
                <div class="wg-sticky-channel bg-slate-900 border-r border-slate-800 px-2.5 sm:px-3 py-2 flex flex-col justify-center shrink-0">
                    <div class="font-black text-xs sm:text-sm text-white truncate" title="${wgEscape(channel)}">${wgEscape(channel)}</div>
                    <div class="flex items-center gap-1.5 mt-0.5">
                        <span class="text-[9px] font-bold uppercase tracking-wider text-slate-400 truncate">${tierInfo.label}</span>
                        <span class="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-800 text-purple-300">${gamesOnCh.length}</span>
                    </div>
                </div>
                <div class="flex flex-col">${lanesHtml}</div>
            </div>
        `;
    }).join('');

    gridBodyEl.innerHTML = `
        <div class="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg wg-hour-width">
            <div id="wg-grid-scroller" class="wg-grid-scroll">
                <div class="wg-grid-canvas">
                    <!-- Sticky Header Row -->
                    <div class="flex wg-sticky-header bg-slate-900 border-b border-slate-800">
                        <div class="wg-sticky-corner bg-slate-950 border-r border-slate-800 px-3 py-2.5 flex items-center justify-between shrink-0">
                            <span class="text-[11px] font-black uppercase tracking-wider text-slate-300">Station</span>
                            <span class="text-[10px] font-mono text-slate-500">${sortedChannels.length} ch</span>
                        </div>
                        <div class="flex relative">
                            ${hourHeadersHtml}
                            ${nowPct !== null ? `<div class="wg-now-line" style="left: ${nowPct.toFixed(4)}%;"></div>` : ''}
                        </div>
                    </div>
                    <!-- Channel Rows -->
                    <div>${rowsHtml}</div>
                </div>
            </div>
        </div>
    `;

    if (shouldAutoScroll) {
        requestAnimationFrame(() => {
            scrollWatchGuideGridToHour(isToday ? Math.max(0, currentHourNum - 1) : 17);
        });
    }
}

function handleWatchGuideChannelFilterInput(val) {
    wgGridChannelQuery = val;
    const gridBodyEl = document.getElementById('wg-grid-body');
    if (gridBodyEl) {
        renderWatchGuideGridBody(gridBodyEl, false);
        renderIcons();
    }
}

function renderWatchGuideGrid(container) {
    const tz = getActiveWatchGuideTimeZone();
    const { dayStartMs, dayEndMs } = getDayWindowBounds(watchGuideSelectedDate, tz);

    if (watchGuideLoading) {
        container.innerHTML = `
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-white flex flex-col items-center justify-center space-y-3">
                <div class="w-10 h-10 border-3 border-slate-800 border-t-purple-500 rounded-full animate-spin"></div>
                <p class="text-xs font-black uppercase tracking-widest text-purple-400">Loading 7 ESPN Scoreboards...</p>
                <p class="text-xs text-slate-400 max-w-md">Pulling CFB, NFL, Men's CBB, NBA, MLB, NHL, and College Baseball TV schedules.</p>
            </div>`;
        return;
    }

    const todayStr = formatDateInTimeZone(new Date(), tz);
    const nowMs = Date.now();
    const isToday = watchGuideSelectedDate === todayStr && nowMs >= dayStartMs && nowMs < dayEndMs;
    const currentHourNum = isToday ? Math.floor((nowMs - dayStartMs) / 3600000) : 19;

    const leagueCounts = {};
    WATCH_GUIDE_LEAGUES.forEach(l => { leagueCounts[l.id] = 0; });
    watchGuideLoadedEvents.forEach(g => { leagueCounts[g.league] = (leagueCounts[g.league] || 0) + 1; });

    container.innerHTML = `
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-4 text-white space-y-3">
            ${watchGuideError ? `<div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">${wgEscape(watchGuideError)}</div>` : ''}

            <div class="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                <!-- League Filter Chips -->
                <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    <button type="button" onclick="wgGridLeagueFilter='ALL'; renderWatchGuideActiveSubTab();" class="min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${wgGridLeagueFilter === 'ALL' ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'}">
                        All (${watchGuideLoadedEvents.length})
                    </button>
                    ${WATCH_GUIDE_LEAGUES.map(l => {
                        const mode = watchGuidePrefs.leagueMode[l.id] || 'all';
                        const modeTag = !wgGridPreviewAll
                            ? (mode === 'favorites' ? ' ★' : (mode === 'favorites_playoffs' ? ' ★🏆' : ''))
                            : '';
                        return `
                            <button type="button" onclick="wgGridLeagueFilter='${l.id}'; renderWatchGuideActiveSubTab();" class="min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${wgGridLeagueFilter === l.id ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'}">
                                ${l.shortLabel}${modeTag} <span class="opacity-70">(${leagueCounts[l.id] || 0})</span>
                            </button>
                        `;
                    }).join('')}
                </div>

                <!-- Preview All vs My Rules Toggle -->
                <div class="flex items-center gap-2 shrink-0">
                    <div class="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                        <button type="button" onclick="wgGridPreviewAll=false; renderWatchGuideActiveSubTab();" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${!wgGridPreviewAll ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}">My League Rules</button>
                        <button type="button" onclick="wgGridPreviewAll=true; renderWatchGuideActiveSubTab();" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${wgGridPreviewAll ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}">Show Every Game</button>
                    </div>
                </div>
            </div>

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div class="relative flex-grow max-w-sm">
                    <input type="search" value="${wgEscape(wgGridChannelQuery)}" oninput="handleWatchGuideChannelFilterInput(this.value)" placeholder="Filter TV station (e.g., ESPN, ABC, CBS, FS1)..." class="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm sm:text-xs font-semibold placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <span class="absolute left-3 top-2.5 text-slate-500"><i data-lucide="search" class="w-4 h-4"></i></span>
                </div>

                <!-- Hour Quick Jump Buttons -->
                <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1 shrink-0">Jump:</span>
                    ${[
                        { label: '8 AM', hr: 8 },
                        { label: '12 PM', hr: 12 },
                        { label: '4 PM', hr: 16 },
                        { label: '7 PM', hr: 19 },
                        { label: '10 PM', hr: 22 },
                    ].map(j => `<button type="button" onclick="scrollWatchGuideGridToHour(${j.hr})" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer whitespace-nowrap">${j.label}</button>`).join('')}
                    ${isToday ? `<button type="button" onclick="scrollWatchGuideGridToHour(${currentHourNum})" class="px-2.5 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-[11px] font-black cursor-pointer whitespace-nowrap">Now</button>` : ''}
                </div>
            </div>
        </div>
        <div id="wg-grid-body"></div>
    `;

    renderWatchGuideGridBody(document.getElementById('wg-grid-body'), true);
}

// ==========================================
// FEATURE 2 UI: DAILY WATCH GUIDE
// ==========================================

function pinDailyWatchGuideRange(startHourIdx, endHourIdx, uid) {
    let anyPinned = true;
    for (let h = startHourIdx; h < endHourIdx; h++) {
        if (wgDailyPinnedOverrides[h] !== uid) {
            anyPinned = false;
            break;
        }
    }
    for (let h = startHourIdx; h < endHourIdx; h++) {
        if (anyPinned) delete wgDailyPinnedOverrides[h];
        else wgDailyPinnedOverrides[h] = uid;
    }
    renderWatchGuideActiveSubTab();
    const homeSec = document.getElementById('section-home');
    if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeContentOnly === 'function') {
        renderHomeContentOnly();
    }
}

function renderDailyHoursCards(targetEl) {
    const tz = getActiveWatchGuideTimeZone();
    const { dayStartMs, dayEndMs } = getDayWindowBounds(watchGuideSelectedDate, tz);
    const todayStr = formatDateInTimeZone(new Date(), tz);
    const nowMs = Date.now();
    const isToday = watchGuideSelectedDate === todayStr && nowMs >= dayStartMs && nowMs < dayEndMs;
    const currentHourIdx = isToday ? Math.floor((nowMs - dayStartMs) / 3600000) : -1;

    const guideHours = buildDailyWatchGuide(watchGuideLoadedEvents, dayStartMs, watchGuidePrefs, {
        includeAllLeagues: wgDailyIncludeAllLeagues,
        pinnedOverrides: wgDailyPinnedOverrides,
    });
    const condensedBlocks = condenseDailyWatchGuide(guideHours);

    const favHourCount = guideHours.filter(h => h.topPick && h.topPick.favMeta.isFavorite).length;
    const playoffHourCount = guideHours.filter(h => h.topPick && h.topPick.isPlayoffPick).length;
    const activeHourCount = guideHours.filter(h => h.topPick).length;

    const summaryEl = document.getElementById('wg-daily-summary-pills');
    if (summaryEl) {
        summaryEl.innerHTML = `
            <span class="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-bold">${condensedBlocks.length} Window${condensedBlocks.length === 1 ? '' : 's'} (${activeHourCount} Active Hr${activeHourCount === 1 ? '' : 's'})</span>
            ${playoffHourCount > 0 ? `<span class="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-black">🏆 ${playoffHourCount} Playoff Hr${playoffHourCount === 1 ? '' : 's'}</span>` : ''}
            <span class="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-black">★ ${favHourCount} Favorite-Team Hr${favHourCount === 1 ? '' : 's'}</span>
        `;
    }

    if (!activeHourCount) {
        targetEl.innerHTML = `
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-white">
                <h3 class="text-base font-black">No Games Match Your Daily Watch Guide Filter</h3>
                <p class="text-xs text-slate-400 mt-1">Try enabling "All 7 Leagues Active" above or adding favorite teams under My Teams &amp; Preferences.</p>
            </div>`;
        return;
    }

    const itemsToRender = wgDailyShowEmptyHours
        ? guideHours.map(slot => ({
            startHourIndex: slot.hourIndex,
            endHourIndex: slot.hourIndex + 1,
            hourCount: 1,
            topPick: slot.topPick,
            isPinned: slot.isPinned,
            alternatives: slot.alternatives,
        }))
        : condensedBlocks;

    const blocks = itemsToRender.map(block => {
        const isCurrentHr = currentHourIdx >= block.startHourIndex && currentHourIdx < block.endHourIndex;
        const timeRangeLabel = `${formatHourLabel(block.startHourIndex)} – ${formatHourLabel(block.endHourIndex)}`;

        if (!block.topPick) {
            return `
                <div class="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span class="font-bold">${timeRangeLabel}</span>
                    <span>No games scheduled</span>
                </div>
            `;
        }

        const pick = block.topPick;
        const g = pick.game;
        const cfg = WATCH_GUIDE_LEAGUE_MAP[g.league];
        const isFav = pick.favMeta.isFavorite;
        const isPlayoffTop = pick.isPlayoffPick;
        const isEveryGameTop = pick.isEveryGamePriority;
        const startTimeStr = formatTimeShortInZone(g.startMs, tz);
        const expanded = Boolean(wgDailyExpandedHours[block.startHourIndex]);

        const cardBorder = isPlayoffTop
            ? 'border-emerald-400/70 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 shadow-lg'
            : (isFav
                ? 'border-amber-400/70 bg-gradient-to-br from-slate-900 via-slate-900 to-purple-950/60 shadow-lg'
                : (isEveryGameTop
                    ? 'border-purple-500/70 bg-slate-900 shadow-md'
                    : (isCurrentHr ? 'border-purple-500 bg-slate-900 shadow-md' : 'border-slate-800 bg-slate-900')));

        const topBadge = isPlayoffTop && isFav
            ? `<span class="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-black uppercase tracking-wider">🏆 Top Selection • Playoff &amp; Favorite</span>`
            : (isPlayoffTop
                ? `<span class="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-black uppercase tracking-wider">🏆 Top Selection • Playoff</span>`
                : (isFav
                    ? `<span class="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-black uppercase tracking-wider">★ Top Selection • Favorite Team</span>`
                    : (isEveryGameTop
                        ? `<span class="px-2.5 py-0.5 rounded-full bg-purple-600/25 text-purple-200 border border-purple-500/40 text-[10px] font-black uppercase tracking-wider">📺 Priority League • Every Game</span>`
                        : `<span class="px-2.5 py-0.5 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/30 text-[10px] font-black uppercase tracking-wider">#1 Recommended</span>`)));

        return `
            <div class="wg-daily-block rounded-2xl border ${cardBorder} p-4 sm:p-5 text-white transition-all">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 font-mono font-black text-xs text-white">
                            ${timeRangeLabel}
                        </span>
                        ${block.hourCount > 1 ? `<span class="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[10px] font-black">${block.hourCount} hrs condensed</span>` : ''}
                        ${isCurrentHr ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-black uppercase"><span class="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse"></span> Now</span>` : ''}
                        ${topBadge}
                        ${block.isPinned ? `<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase">Pinned</span>` : ''}
                    </div>
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase border ${cfg?.badgeClass || 'bg-slate-800 text-slate-300'}">${g.league}</span>
                        ${g.channels.map(ch => `<span class="px-2.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-xs font-black text-white">${wgEscape(ch)}</span>`).join('')}
                    </div>
                </div>

                <!-- Matchup Row -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/80 border border-slate-800/90 cursor-pointer hover:border-purple-500/60 transition-colors" onclick="openWatchGuideGameModal('${g.uid}')">
                    <div class="flex items-center gap-3 sm:gap-5 min-w-0 flex-wrap">
                        <!-- Away -->
                        <div class="flex items-center gap-2 min-w-0">
                            ${g.away.logo ? `<img src="${g.away.logo}" alt="" class="w-8 h-8 object-contain logo-shadow shrink-0">` : `<div class="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-black text-xs shrink-0">${wgEscape(g.away.abbr)}</div>`}
                            <div class="min-w-0">
                                <div class="text-sm sm:text-base font-black truncate ${pick.favMeta.awayFav ? 'text-amber-300' : 'text-white'}">
                                    ${g.away.rank ? `<span class="text-purple-400 mr-1">#${g.away.rank}</span>` : ''}${wgEscape(g.away.name)}
                                </div>
                                ${g.away.record ? `<div class="text-[11px] text-slate-400 font-semibold">${wgEscape(g.away.record)}</div>` : ''}
                            </div>
                            ${g.away.score !== null && g.statusState !== 'pre' ? `<span class="font-mono font-black text-lg text-white ml-1">${g.away.score}</span>` : ''}
                        </div>

                        <span class="text-xs font-black text-slate-500 uppercase">@</span>

                        <!-- Home -->
                        <div class="flex items-center gap-2 min-w-0">
                            ${g.home.logo ? `<img src="${g.home.logo}" alt="" class="w-8 h-8 object-contain logo-shadow shrink-0">` : `<div class="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-black text-xs shrink-0">${wgEscape(g.home.abbr)}</div>`}
                            <div class="min-w-0">
                                <div class="text-sm sm:text-base font-black truncate ${pick.favMeta.homeFav ? 'text-amber-300' : 'text-white'}">
                                    ${g.home.rank ? `<span class="text-purple-400 mr-1">#${g.home.rank}</span>` : ''}${wgEscape(g.home.name)}
                                </div>
                                ${g.home.record ? `<div class="text-[11px] text-slate-400 font-semibold">${wgEscape(g.home.record)}</div>` : ''}
                            </div>
                            ${g.home.score !== null && g.statusState !== 'pre' ? `<span class="font-mono font-black text-lg text-white ml-1">${g.home.score}</span>` : ''}
                        </div>
                    </div>

                    <div class="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                        <span class="text-xs font-bold ${g.statusState === 'in' ? 'text-rose-400' : 'text-slate-300'}">${g.statusState === 'pre' ? startTimeStr : wgEscape(g.statusDetail || g.statusState.toUpperCase())}</span>
                        ${g.oddsDetails ? `<span class="text-[11px] font-mono font-bold text-slate-400">${wgEscape(g.oddsDetails)}</span>` : ''}
                    </div>
                </div>

                <!-- Why This Won + Runner-ups Toggle -->
                <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        ${pick.reasons.map(r => `<span class="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 text-[11px] font-semibold border border-slate-700/80">${wgEscape(r)}</span>`).join('')}
                    </div>
                    <div class="flex items-center gap-2">
                        ${block.isPinned ? `<button type="button" onclick="pinDailyWatchGuideRange(${block.startHourIndex}, ${block.endHourIndex}, '${g.uid}')" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer">Reset Auto</button>` : ''}
                        ${block.alternatives.length ? `
                            <button type="button" onclick="wgDailyExpandedHours[${block.startHourIndex}]=!wgDailyExpandedHours[${block.startHourIndex}]; renderWatchGuideActiveSubTab();" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-purple-300 border border-slate-700 cursor-pointer flex items-center gap-1">
                                <span>${expanded ? 'Hide' : 'See'} ${block.alternatives.length} other game${block.alternatives.length === 1 ? '' : 's'}</span>
                                <i data-lucide="${expanded ? 'chevron-up' : 'chevron-down'}" class="w-3.5 h-3.5"></i>
                            </button>
                        ` : ''}
                    </div>
                </div>

                ${expanded && block.alternatives.length ? `
                    <div class="mt-3 pt-3 border-t border-slate-800 space-y-2 max-h-72 overflow-y-auto no-scrollbar">
                        ${block.alternatives.slice(0, 12).map((alt, idx) => {
                            const ag = alt.game;
                            const acfg = WATCH_GUIDE_LEAGUE_MAP[ag.league];
                            return `
                                <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                                    <div class="flex items-center gap-2 min-w-0">
                                        <span class="font-mono font-bold text-slate-500 w-5">#${idx + 2}</span>
                                        <span class="px-1.5 py-0.5 rounded text-[10px] font-black border ${acfg?.badgeClass || ''}">${ag.league}</span>
                                        <span class="font-bold text-white truncate">${ag.away.rank ? `#${ag.away.rank} ` : ''}${wgEscape(ag.away.shortName)} @ ${ag.home.rank ? `#${ag.home.rank} ` : ''}${wgEscape(ag.home.shortName)}</span>
                                        <span class="text-slate-400 font-semibold">${wgEscape(ag.channels.join(', '))}</span>
                                    </div>
                                    <div class="flex items-center gap-2 shrink-0">
                                        <span class="text-[10px] font-mono text-slate-400">Score ${Math.round(alt.totalScore)}</span>
                                        <button type="button" onclick="pinDailyWatchGuideRange(${block.startHourIndex}, ${block.endHourIndex}, '${ag.uid}')" class="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white font-bold text-[11px] border border-purple-500/30 cursor-pointer">Watch Instead</button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                        ${block.alternatives.length > 12 ? `<p class="text-[11px] text-slate-500 text-center pt-1">Showing top 12 of ${block.alternatives.length} alternatives (use TV Grid to view all).</p>` : ''}
                    </div>
                ` : ''}
            </div>
        `;
    });

    targetEl.innerHTML = blocks.join('');
}

function renderDailyWatchGuide(container) {
    if (watchGuideLoading) {
        container.innerHTML = `
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-white flex flex-col items-center justify-center space-y-3">
                <div class="w-10 h-10 border-3 border-slate-800 border-t-purple-500 rounded-full animate-spin"></div>
                <p class="text-xs font-black uppercase tracking-widest text-purple-400">Building Your Daily Watch Guide...</p>
            </div>`;
        return;
    }

    const everyGameLeagues = WATCH_GUIDE_LEAGUES
        .filter(l => (watchGuidePrefs.leagueMode?.[l.id] || 'all') === 'all')
        .map(l => l.shortLabel);

    container.innerHTML = `
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h3 class="text-base sm:text-lg font-black text-white flex items-center gap-2">
                        <i data-lucide="sparkles" class="w-4 h-4 text-amber-400"></i>
                        <span>Daily Watch Guide</span>
                    </h3>
                    <p class="text-xs text-slate-400">Automatic ranking: ${everyGameLeagues.length ? `Every-Game Leagues (${everyGameLeagues.join(', ')}) &amp; ` : ''}Playoffs → Favorite Teams → League Priority → Ranked Matchups → Live Closeness.</p>
                    <div id="wg-daily-summary-pills" class="flex items-center gap-2 mt-2 flex-wrap"></div>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                    <button type="button" onclick="wgDailyIncludeAllLeagues=!wgDailyIncludeAllLeagues; renderWatchGuideActiveSubTab();" class="min-h-[40px] px-3 py-2 rounded-xl border font-bold text-xs cursor-pointer ${wgDailyIncludeAllLeagues ? 'bg-purple-600 text-white border-purple-500' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}">
                        ${wgDailyIncludeAllLeagues ? 'All 7 Leagues Active' : 'Using My League Rules'}
                    </button>
                    <button type="button" onclick="wgDailyShowEmptyHours=!wgDailyShowEmptyHours; renderWatchGuideActiveSubTab();" class="min-h-[40px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-bold text-xs cursor-pointer">
                        ${wgDailyShowEmptyHours ? 'Condense View' : 'Show All 24 Hours'}
                    </button>
                </div>
            </div>
        </div>

        <div id="wg-daily-hours-list" class="space-y-3"></div>
    `;

    const listEl = document.getElementById('wg-daily-hours-list');
    if (listEl) renderDailyHoursCards(listEl);
}

// ==========================================
// FEATURE 3 UI: YOUR QUAD BOX (4-GAME QUADRANT VIEW)
// ==========================================

function getWatchGuideTeamColors(teamObj, leagueId) {
    if (!teamObj) return { primary: '#334155', secondary: '#FFFFFF' };
    const candidates = [teamObj.shortName, teamObj.name, teamObj.abbr].filter(Boolean);

    if (leagueId === 'CFB' && typeof cfbColors !== 'undefined') {
        for (const c of candidates) {
            if (cfbColors[c]) return cfbColors[c];
        }
    }
    if (leagueId === 'NFL' && typeof nflColors !== 'undefined') {
        for (const c of candidates) {
            if (nflColors[c]) return nflColors[c];
        }
    }
    if (teamObj.color) {
        if (typeof ensureContrast === 'function') {
            return ensureContrast(teamObj.color, teamObj.alternateColor);
        }
        return { primary: teamObj.color, secondary: teamObj.alternateColor || '#FFFFFF' };
    }
    return { primary: '#334155', secondary: '#FFFFFF' };
}

const WATCH_GUIDE_COLLEGE_SPORT_ICONS = {
    CFB: 'rugby-ball',
    CBB: 'basketball',
    CBASE: 'baseball',
};

function getCollegeQuadSportIcon(leagueId) {
    return WATCH_GUIDE_COLLEGE_SPORT_ICONS[leagueId] || '';
}

function scoreExtraGameForQuadSlot(game, slotStartMs, prefs = watchGuidePrefs) {
    const priorityList = Array.isArray(prefs?.leaguePriority) && prefs.leaguePriority.length
        ? prefs.leaguePriority
        : WATCH_GUIDE_LEAGUES.map(l => l.id);
    const leagueIdx = priorityList.indexOf(game.league);
    const rankPos = leagueIdx === -1 ? priorityList.length : leagueIdx;
    const leagueScore = (7 - Math.min(6, rankPos)) * 180;

    const homeRank = Number(game.home?.rank || 0);
    const awayRank = Number(game.away?.rank || 0);
    const rankedBonus = (homeRank >= 1 && homeRank <= 25 ? (26 - homeRank) * 10 : 0)
        + (awayRank >= 1 && awayRank <= 25 ? (26 - awayRank) * 10 : 0)
        + (homeRank >= 1 && homeRank <= 25 && awayRank >= 1 && awayRank <= 25 ? 280 : 0);
    const playoffBonus = game.playoffTier >= 2 ? 420 : (game.playoffTier === 1 ? 220 : 0);
    const closenessBonus = computeGameClosenessScore(game);
    const matchupScore = playoffBonus + rankedBonus + closenessBonus;
    const totalScore = leagueScore + matchupScore;

    const reasons = [];
    reasons.push(`#${rankPos + 1} League`);
    if (game.isPlayoff) reasons.push(game.playoffTier >= 2 ? 'Playoff' : 'Bowl');
    if (homeRank && awayRank) reasons.push(`#${awayRank} vs #${homeRank}`);
    else if (homeRank || awayRank) reasons.push(`Top 25 (#${homeRank || awayRank})`);
    if (game.statusState === 'in' && closenessBonus >= 50) reasons.push('Close Live');
    else if (game.statusState === 'pre' && closenessBonus >= 40) reasons.push('Tight Spread');

    return {
        game,
        totalScore,
        leagueScore,
        matchupScore,
        leagueRank: rankPos + 1,
        reasons,
    };
}

function getQuadBoxOtherGamesForWindow(startMs, endMs, currentBlockGames, events, prefs = watchGuidePrefs) {
    const currentGames = (currentBlockGames || []).map(p => p?.game).filter(Boolean);
    const inSlotUids = new Set(currentGames.map(g => g.uid).filter(Boolean));
    const watchable = filterWatchGuideGames(events, prefs, {
        respectLeagueMode: false,
        leagueFilter: 'ALL',
    });
    return watchable
        .filter(g => g.endMs > startMs && g.startMs < endMs && !inSlotUids.has(g.uid))
        .filter(g => {
            const concurrentCurrent = currentGames.filter(cg => Math.min(cg.endMs, g.endMs) > Math.max(cg.startMs, g.startMs));
            return canGamesShareQuadBox([...concurrentCurrent, g]);
        })
        .map(g => scoreExtraGameForQuadSlot(g, startMs, prefs))
        .sort((a, b) => b.totalScore - a.totalScore || b.matchupScore - a.matchupScore || a.leagueRank - b.leagueRank || a.game.startMs - b.game.startMs || a.game.uid.localeCompare(b.game.uid));
}

function renderQuadBoxSlotCard(pick, blockCtx = null) {
    if (!pick) {
        if (blockCtx && blockCtx.hasAvailableExtras) {
            return `
                <button type="button"
                    onclick="openQuadAddGameModal(${blockCtx.startMs}, ${blockCtx.endMs})"
                    aria-label="Add another game to open Quad Box slot"
                    title="Browse other games happening at this time"
                    class="wg-quad-empty wg-quad-empty-square group flex items-center justify-center border-2 border-dashed border-slate-700 hover:border-purple-400/80 bg-slate-950/70 hover:bg-slate-900/90 transition-all cursor-pointer">
                    <span class="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-slate-800/80 group-hover:bg-purple-600/25 border border-slate-700 group-hover:border-purple-400/60 flex items-center justify-center transition-all shadow-inner">
                        <i data-lucide="plus" class="w-8 h-8 sm:w-9 sm:h-9 text-slate-300 group-hover:text-purple-300 stroke-[2.5]"></i>
                    </span>
                </button>
            `;
        }
        return `<div class="wg-quad-empty wg-quad-empty-square" aria-hidden="true"></div>`;
    }

    const g = pick.game;
    const awayColors = getWatchGuideTeamColors(g.away, g.league);
    const homeColors = getWatchGuideTeamColors(g.home, g.league);
    const awayBg = awayColors.primary || '#334155';
    let homeBg = homeColors.primary || '#64748B';

    // If both teams share nearly identical primary colors, fall back to home's secondary color for clear diagonal separation
    if (typeof getContrastRatio === 'function' && getContrastRatio(awayBg, homeBg) < 1.25 && homeColors.secondary) {
        homeBg = homeColors.secondary;
    }

    const networkLabel = (g.channels && g.channels.length) ? g.channels.join(' / ') : '';
    const sportIconName = getCollegeQuadSportIcon(g.league);
    const tz = blockCtx?.tz || getActiveWatchGuideTimeZone();
    const startTimeStr = formatTimeShortInZone(g.startMs, tz);

    return `
        <div role="button"
            tabindex="0"
            onclick="openWatchGuideGameModal('${g.uid}')"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openWatchGuideGameModal('${g.uid}');}"
            aria-label="${wgEscape(g.away.name)} at ${wgEscape(g.home.name)} on ${wgEscape(networkLabel)}"
            style="background-color: ${homeBg};"
            class="wg-quad-card wg-quad-square cursor-pointer">
            <!-- Top-left triangle (Away team color & logo) -->
            <div class="wg-quad-half-top" style="background-color: ${awayBg};">
                ${g.away.logo ? `<img src="${g.away.logo}" alt="" class="logo-shadow" style="position:absolute; top:14%; left:14%; width:33%; height:33%; object-fit:contain;">` : ''}
            </div>

            <!-- Bottom-right triangle (Home team color & logo) -->
            <div class="wg-quad-half-bottom" style="background-color: ${homeBg};">
                ${g.home.logo ? `<img src="${g.home.logo}" alt="" class="logo-shadow" style="position:absolute; bottom:19%; right:13%; width:32%; height:32%; object-fit:contain;">` : ''}
            </div>

            <!-- Subtle lighting sheen -->
            <div class="pointer-events-none" style="position:absolute; inset:0; background:radial-gradient(circle at 22% 22%, rgba(255,255,255,0.14), transparent 55%), radial-gradient(circle at 80% 80%, rgba(0,0,0,0.22), transparent 55%); z-index:4;"></div>

            <!-- Small remove X button in top-right corner -->
            <button type="button"
                onclick="event.stopPropagation(); dismissQuadBoxGame('${g.uid}');"
                aria-label="Remove ${wgEscape(g.away.shortName)} at ${wgEscape(g.home.shortName)} from Quad Box"
                title="Remove from Quad Box"
                style="position:absolute; top:0.5rem; right:0.5rem; z-index:11;"
                class="wg-quad-remove-btn w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-slate-950/85 hover:bg-rose-600/90 border border-white/25 text-white flex items-center justify-center shadow-lg transition-colors cursor-pointer">
                <i data-lucide="x" class="w-3.5 h-3.5"></i>
            </button>

            <!-- Bottom bar: Network (+ college sport symbol) bottom-left & start time bottom-right -->
            <div class="pointer-events-none flex items-center justify-between gap-1.5" style="position:absolute; bottom:0.5rem; left:0.5rem; right:0.5rem; z-index:10; display:flex; align-items:center; justify-content:space-between; gap:0.375rem;">
                <span class="wg-quad-network inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-white/25 text-white font-black text-[11px] sm:text-xs tracking-wide shadow-lg min-w-0">
                    ${sportIconName ? `<i data-lucide="${sportIconName}" class="w-3.5 h-3.5 shrink-0 wg-quad-sport-icon" aria-hidden="true"></i>` : ''}
                    <span class="truncate">${wgEscape(networkLabel)}</span>
                </span>
                <span class="wg-quad-start-time inline-block px-2 py-0.5 rounded-full bg-slate-950/90 border border-white/25 text-slate-100 font-mono font-black text-[10px] sm:text-[11px] tracking-tight shadow-lg shrink-0">
                    ${wgEscape(startTimeStr)}
                </span>
            </div>
        </div>
    `;
}

function formatQuadDuration(min) {
    const total = Math.max(1, Math.round(Number(min) || 0));
    const hrs = Math.floor(total / 60);
    const mins = total % 60;
    if (hrs && mins) return `${hrs}h ${mins}m`;
    if (hrs) return `${hrs}h`;
    return `${mins}m`;
}

function renderQuadBoxView(container) {
    if (watchGuideLoading) {
        container.innerHTML = `
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-white flex flex-col items-center justify-center space-y-3">
                <div class="w-10 h-10 border-3 border-slate-800 border-t-purple-500 rounded-full animate-spin"></div>
                <p class="text-xs font-black uppercase tracking-widest text-purple-400">Building Your Quad Box...</p>
            </div>`;
        return;
    }

    const tz = getActiveWatchGuideTimeZone();
    const { dayStartMs, dayEndMs } = getDayWindowBounds(watchGuideSelectedDate, tz);
    const todayStr = formatDateInTimeZone(new Date(), tz);
    const nowMs = Date.now();
    const isToday = watchGuideSelectedDate === todayStr && nowMs >= dayStartMs && nowMs < dayEndMs;

    const blocks = buildQuadBoxSchedule(watchGuideLoadedEvents, dayStartMs, watchGuidePrefs, {
        includeAllLeagues: wgQuadIncludeAllLeagues,
        dayEndMs,
    });

    const blocksHtml = blocks.length ? blocks.map(block => {
        const isCurrentBlock = isToday && nowMs >= block.startMs && nowMs < block.endMs;
        const startLabel = formatTimeShortInZone(block.startMs, tz);
        const endLabel = block.endMs >= dayEndMs ? '12:00 AM' : formatTimeShortInZone(block.endMs, tz);
        const timeRangeLabel = `${startLabel} – ${endLabel}`;
        const durLabel = formatQuadDuration(block.durationMin);
        const extraCandidates = block.games.length < 4
            ? getQuadBoxOtherGamesForWindow(block.startMs, block.endMs, block.games, watchGuideLoadedEvents, watchGuidePrefs)
            : [];
        const hasAvailableExtras = extraCandidates.length > 0;
        const isSingle = block.games.length === 1 && !hasAvailableExtras;
        const blockCtx = { startMs: block.startMs, endMs: block.endMs, hasAvailableExtras, tz };

        const bodyHtml = isSingle
            ? `<div class="max-w-[260px] mx-auto">${renderQuadBoxSlotCard(block.games[0], blockCtx)}</div>`
            : `<div class="grid grid-cols-2 gap-3 max-w-lg mx-auto">
                ${[0, 1, 2, 3].map(idx => renderQuadBoxSlotCard(block.games[idx] || null, blockCtx)).join('')}
               </div>`;

        return `
            <div class="wg-quad-block rounded-2xl border ${isCurrentBlock ? 'border-purple-500 shadow-lg' : 'border-slate-800'} bg-slate-900 p-4 sm:p-5 text-white space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 font-mono font-black text-xs text-white">${timeRangeLabel}</span>
                        <span class="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[10px] font-black">${durLabel}</span>
                        ${isCurrentBlock ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-black uppercase"><span class="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse"></span> Now</span>` : ''}
                    </div>
                </div>
                ${bodyHtml}
            </div>
        `;
    }).join('') : `
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-white">
            <h3 class="text-base font-black">No Games Match Your Quad Box Filter</h3>
            <p class="text-xs text-slate-400 mt-1">Try enabling "All 7 Leagues Active" above or adjusting your team/league preferences.</p>
        </div>
    `;

    container.innerHTML = `
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h3 class="text-base sm:text-lg font-black text-white flex items-center gap-2">
                        <i data-lucide="grid-2x2" class="w-4 h-4 text-purple-400"></i>
                        <span>Your Quad Box</span>
                    </h3>
                    <p class="text-xs text-slate-400">Fewest possible windows — updates only when a game enters or leaves your Quad Box.</p>
                    <div class="flex items-center gap-2 mt-2 flex-wrap">
                        <span class="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-bold">${blocks.length} TV Window${blocks.length === 1 ? '' : 's'}</span>
                        ${(() => {
                            const removedCount = (watchGuidePrefs.quadRemovedUids || []).filter(uid => watchGuideLoadedEvents.some(ev => ev.uid === uid)).length;
                            return removedCount ? `<button type="button" onclick="restoreAllQuadRemovedGames()" class="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[11px] font-bold cursor-pointer">Restore ${removedCount} Removed</button>` : '';
                        })()}
                    </div>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                    <button type="button" onclick="wgQuadIncludeAllLeagues=!wgQuadIncludeAllLeagues; renderWatchGuideActiveSubTab();" class="min-h-[40px] px-3 py-2 rounded-xl border font-bold text-xs cursor-pointer ${wgQuadIncludeAllLeagues ? 'bg-purple-600 text-white border-purple-500' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}">
                        ${wgQuadIncludeAllLeagues ? 'All 7 Leagues Active' : 'Using My League Rules'}
                    </button>
                </div>
            </div>
        </div>

        <div id="wg-quad-list" class="space-y-3">${blocksHtml}</div>
    `;
}

// ==========================================
// PREFERENCES UI: FAVORITES, LEAGUE MODES & PRIORITY
// ==========================================

function setLeagueWatchMode(leagueId, mode) {
    const validMode = (mode === 'favorites' || mode === 'favorites_playoffs') ? mode : 'all';
    watchGuidePrefs.leagueMode[leagueId] = validMode;
    const modeLabel = validMode === 'favorites'
        ? 'Favorites Only'
        : (validMode === 'favorites_playoffs' ? 'Favorites & Playoffs' : 'Every Game');
    saveWatchGuidePrefs(`${WATCH_GUIDE_LEAGUE_MAP[leagueId]?.shortLabel || leagueId}: ${modeLabel}`);
    renderWatchGuideActiveSubTab();
    const homeSec = document.getElementById('section-home');
    if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeContentOnly === 'function') {
        renderHomeContentOnly();
    }
}

function addFavoriteTeamToLeague(leagueId, teamIndex) {
    const dir = watchGuideTeamsDirectory[leagueId] || [];
    const team = dir[teamIndex];
    if (!team) return;
    const list = watchGuidePrefs.favoriteTeams[leagueId] || [];
    if (!list.some(t => (t.id && team.id && t.id === team.id) || normTeamToken(t.name) === normTeamToken(team.name))) {
        list.push({ ...team });
        watchGuidePrefs.favoriteTeams[leagueId] = list;
        wgTeamSearchQueries[leagueId] = '';
        saveWatchGuidePrefs(`Added ${team.shortName} to ${leagueId} Favorites`);
        renderWatchGuideActiveSubTab();
    }
}

function removeFavoriteTeamFromLeague(leagueId, idx) {
    const list = watchGuidePrefs.favoriteTeams[leagueId] || [];
    list.splice(idx, 1);
    watchGuidePrefs.favoriteTeams[leagueId] = list;
    saveWatchGuidePrefs('Removed favorite team');
    renderWatchGuideActiveSubTab();
    const homeSec = document.getElementById('section-home');
    if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeContentOnly === 'function') {
        renderHomeContentOnly();
    }
}

function moveLeaguePriority(leagueId, delta) {
    const arr = [...watchGuidePrefs.leaguePriority];
    const idx = arr.indexOf(leagueId);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    watchGuidePrefs.leaguePriority = arr;
    saveWatchGuidePrefs('Updated League Priority');
    renderWatchGuideActiveSubTab();
    const homeSec = document.getElementById('section-home');
    if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeContentOnly === 'function') {
        renderHomeContentOnly();
    }
}

function toggleStreamingService(serviceName) {
    if (!watchGuidePrefs.streamingServices || typeof watchGuidePrefs.streamingServices !== 'object') {
        watchGuidePrefs.streamingServices = getDefaultWatchGuidePrefs().streamingServices;
    }
    const cur = watchGuidePrefs.streamingServices[serviceName] !== false;
    watchGuidePrefs.streamingServices[serviceName] = !cur;
    saveWatchGuidePrefs(`${serviceName}: ${!cur ? 'Enabled' : 'Hidden'}`);
    renderWatchGuideView();
}

function setAllStreamingServices(enabled) {
    watchGuidePrefs.streamingServices = Object.fromEntries(STREAMING_SERVICE_OPTIONS.map(s => [s, Boolean(enabled)]));
    saveWatchGuidePrefs(enabled ? 'All streaming services enabled' : 'All streaming services hidden');
    renderWatchGuideView();
}

function resetWatchGuideDefaults() {
    watchGuidePrefs = getDefaultWatchGuidePrefs();
    saveWatchGuidePrefs('Reset Watch Guide preferences to defaults');
    renderWatchGuideActiveSubTab();
    const homeSec = document.getElementById('section-home');
    if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeContentOnly === 'function') {
        renderHomeContentOnly();
    }
}

function renderTeamAutocompleteResults(leagueId) {
    const resultsEl = document.getElementById(`wg-team-results-${leagueId}`);
    if (!resultsEl) return;
    const q = (wgTeamSearchQueries[leagueId] || '').trim().toLowerCase();
    const dir = watchGuideTeamsDirectory[leagueId] || [];

    if (!q) {
        resultsEl.classList.add('hidden');
        resultsEl.innerHTML = '';
        return;
    }

    const matches = [];
    for (let i = 0; i < dir.length; i++) {
        const t = dir[i];
        if (t.name.toLowerCase().includes(q) || t.shortName.toLowerCase().includes(q) || t.abbr.toLowerCase().includes(q)) {
            matches.push({ team: t, index: i });
            if (matches.length >= 20) break;
        }
    }

    if (!matches.length) {
        resultsEl.classList.remove('hidden');
        resultsEl.innerHTML = `<div class="p-3 text-xs text-slate-400">No matching ${leagueId} teams found.</div>`;
        return;
    }

    resultsEl.classList.remove('hidden');
    resultsEl.innerHTML = matches.map(({ team, index }) => `
        <button type="button" onclick="addFavoriteTeamToLeague('${leagueId}', ${index})" class="w-full px-3 py-2 text-left hover:bg-slate-800 flex items-center justify-between gap-2 text-xs text-white border-b border-slate-800/70 last:border-none cursor-pointer">
            <span class="flex items-center gap-2 min-w-0">
                ${team.logo ? `<img src="${team.logo}" alt="" class="w-5 h-5 object-contain shrink-0">` : ''}
                <span class="font-bold truncate">${wgEscape(team.name)}</span>
            </span>
            <span class="text-[10px] font-black text-purple-400 shrink-0">+ Add</span>
        </button>
    `).join('');
}

function renderWatchGuidePrefs(container) {
    const priorityItems = watchGuidePrefs.leaguePriority.map((leagueId, idx) => {
        const cfg = WATCH_GUIDE_LEAGUE_MAP[leagueId];
        return `
            <div data-league-id="${leagueId}" class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <div class="flex items-center gap-2.5">
                    <span class="w-6 h-6 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/30 flex items-center justify-center font-mono font-black text-xs">${idx + 1}</span>
                    <span class="px-2 py-0.5 rounded text-[10px] font-black border ${cfg?.badgeClass || ''}">${cfg?.shortLabel}</span>
                    <span class="text-xs font-bold text-white">${cfg?.label}</span>
                </div>
                <div class="flex items-center gap-1">
                    <button type="button" onclick="moveLeaguePriority('${leagueId}', -1)" ${idx === 0 ? 'disabled' : ''} aria-label="Move ${cfg?.label} up" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 cursor-pointer"><i data-lucide="arrow-up" class="w-3.5 h-3.5"></i></button>
                    <button type="button" onclick="moveLeaguePriority('${leagueId}', 1)" ${idx === watchGuidePrefs.leaguePriority.length - 1 ? 'disabled' : ''} aria-label="Move ${cfg?.label} down" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 cursor-pointer"><i data-lucide="arrow-down" class="w-3.5 h-3.5"></i></button>
                </div>
            </div>
        `;
    }).join('');

    const leagueCardsHtml = WATCH_GUIDE_LEAGUES.map(l => {
        const mode = watchGuidePrefs.leagueMode[l.id] || 'all';
        const favs = watchGuidePrefs.favoriteTeams[l.id] || [];
        const dirCount = (watchGuideTeamsDirectory[l.id] || []).length;

        return `
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white flex flex-col justify-between space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                        <span class="px-2 py-0.5 rounded text-[10px] font-black border ${l.badgeClass}">${l.shortLabel}</span>
                        <h4 class="text-sm sm:text-base font-black text-white">${l.label}</h4>
                    </div>
                    <!-- 3-Way Visibility Toggle -->
                    <div class="inline-flex flex-wrap bg-slate-950 p-1 rounded-xl border border-slate-800 gap-0.5">
                        <button type="button" onclick="setLeagueWatchMode('${l.id}', 'favorites')" class="px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${mode === 'favorites' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}">Favorites Only</button>
                        <button type="button" onclick="setLeagueWatchMode('${l.id}', 'favorites_playoffs')" class="px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${mode === 'favorites_playoffs' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}">Favorites &amp; Playoffs</button>
                        <button type="button" onclick="setLeagueWatchMode('${l.id}', 'all')" class="px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${mode === 'all' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}">Every Game</button>
                    </div>
                </div>

                <!-- Team Search -->
                <div class="relative">
                    <input type="search"
                        id="wg-team-input-${l.id}"
                        value="${wgEscape(wgTeamSearchQueries[l.id] || '')}"
                        oninput="wgTeamSearchQueries['${l.id}']=this.value; renderTeamAutocompleteResults('${l.id}');"
                        onfocus="renderTeamAutocompleteResults('${l.id}');"
                        placeholder="Search ${dirCount ? dirCount + ' ' : ''}${l.shortLabel} teams to add favorite..."
                        class="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm sm:text-xs font-semibold placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <span class="absolute left-3 top-3 text-slate-500"><i data-lucide="search" class="w-4 h-4"></i></span>
                    <div id="wg-team-results-${l.id}" class="hidden absolute left-0 right-0 top-full mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 max-h-56 overflow-y-auto"></div>
                </div>

                <!-- Selected Favorites -->
                <div class="flex flex-wrap gap-1.5 min-h-[32px]">
                    ${favs.length ? favs.map((t, idx) => {
                        const chipLogo = t.logo || (typeof teamLogos !== 'undefined' && teamLogos[t.name]) || (l.id === 'NFL' ? (NFL_STATIC_TEAM_MAP[normTeamToken(t.name)]?.logo || '') : '');
                        return `
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-bold">
                            ${chipLogo ? `<img src="${chipLogo}" alt="" class="w-4 h-4 object-contain shrink-0">` : ''}
                            <span>${wgEscape(t.shortName || t.name)}</span>
                            <button type="button" onclick="removeFavoriteTeamFromLeague('${l.id}', ${idx})" aria-label="Remove ${wgEscape(t.name)}" class="text-amber-300 hover:text-white ml-0.5 cursor-pointer font-black">&times;</button>
                        </span>
                    `; }).join('') : `<span class="text-[11px] text-slate-500 italic">No favorite teams added yet${mode === 'favorites' ? ' (currently hiding this league)' : (mode === 'favorites_playoffs' ? ' (showing playoffs only)' : '')}.</span>`}
                </div>
            </div>
        `;
    }).join('');

    const everyGameCount = WATCH_GUIDE_LEAGUES.filter(l => (watchGuidePrefs.leagueMode?.[l.id] || 'all') === 'all').length;
    const enabledStreamingCount = STREAMING_SERVICE_OPTIONS.filter(s => watchGuidePrefs.streamingServices?.[s] !== false).length;

    const streamingButtonsHtml = STREAMING_SERVICE_OPTIONS.map(svc => {
        const isOn = watchGuidePrefs.streamingServices?.[svc] !== false;
        return `
            <button type="button"
                data-streaming-service="${wgEscape(svc)}"
                aria-pressed="${isOn}"
                onclick="toggleStreamingService('${svc.replace(/'/g, "\\'")}')"
                class="min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${isOn ? 'bg-purple-600/20 border-purple-500/60 text-white shadow-xs' : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'}">
                <span class="truncate">${wgEscape(svc)}</span>
                <span class="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${isOn ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-500'}">
                    ${isOn ? '✓' : '✕'}
                </span>
            </button>
        `;
    }).join('');

    container.innerHTML = `
        <!-- My Streaming Services Selector -->
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white space-y-3 mb-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <div class="flex items-center gap-2 flex-wrap">
                        <h4 class="text-sm sm:text-base font-black text-white">My Streaming Services</h4>
                        <span class="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-bold">${enabledStreamingCount} / ${STREAMING_SERVICE_OPTIONS.length} Enabled</span>
                    </div>
                    <p class="text-xs text-slate-400 mt-0.5">Select the streaming services you have — games only airing on unchecked services will be hidden across your TV Grid, Daily Watch Guide, and Quad Box.</p>
                </div>
                <div class="flex items-center flex-wrap gap-2 shrink-0">
                    <button type="button" onclick="setAllStreamingServices(true)" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 cursor-pointer">Select All</button>
                    <button type="button" onclick="setAllStreamingServices(false)" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-400 hover:text-white border border-slate-700 cursor-pointer">Clear All</button>
                    <button type="button" onclick="setAllStreamingServices(true)" class="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-black text-emerald-300 border border-emerald-500/40 cursor-pointer">Illegal Streaming (I'm broke)</button>
                </div>
            </div>
            <div id="wg-streaming-services-grid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
                ${streamingButtonsHtml}
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div class="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                ${leagueCardsHtml}
            </div>

            <!-- Daily Watch Guide Rules -->
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white space-y-4 h-fit">
                <div class="flex items-center justify-between">
                    <div>
                        <h4 class="text-sm sm:text-base font-black text-white">Daily Watch Guide Rules</h4>
                        <p class="text-[11px] text-slate-400">Automatic hierarchical ranking order.</p>
                    </div>
                    <button type="button" onclick="resetWatchGuideDefaults()" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 cursor-pointer">Reset</button>
                </div>

                <div class="space-y-2">
                    <div class="text-[10px] font-black uppercase tracking-wider text-purple-400">League Priority Order (1 = Highest)</div>
                    <div id="wg-league-priority-list" class="space-y-1.5">${priorityItems}</div>
                </div>

                <div class="pt-2 border-t border-slate-800 space-y-1.5">
                    <div class="text-[10px] font-black uppercase tracking-wider text-purple-400">Automatic Ranking Order</div>
                    <ol class="text-xs text-slate-300 space-y-1 font-semibold">
                        <li class="flex items-center justify-between">
                            <span>1. Every-Game Leagues &amp; Playoffs</span>
                            <span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">${everyGameCount}/7 Every Game</span>
                        </li>
                        <li>2. Your Favorite Teams</li>
                        <li>3. League Priority Order (1–7)</li>
                        <li>4. Ranked Matchups</li>
                        <li>5. Live Closeness</li>
                    </ol>
                </div>

                <div class="pt-2 flex gap-2 flex-wrap">
                    <button type="button" onclick="setWatchGuideSubTab('grid')" class="flex-1 py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700 cursor-pointer">TV Grid</button>
                    <button type="button" onclick="setWatchGuideSubTab('daily')" class="flex-1 py-2.5 px-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-bold text-white cursor-pointer">Daily Guide</button>
                    <button type="button" onclick="setWatchGuideSubTab('quad')" class="flex-1 py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-purple-300 border border-purple-500/40 cursor-pointer">Quad Box</button>
                </div>
            </div>
        </div>
    `;

    const listEl = document.getElementById('wg-league-priority-list');
    if (listEl && typeof Sortable !== 'undefined') {
        if (wgLeagueSortableInstance) {
            try { wgLeagueSortableInstance.destroy(); } catch (e) {}
        }
        wgLeagueSortableInstance = Sortable.create(listEl, {
            animation: 150,
            onEnd: () => {
                const newOrder = Array.from(listEl.querySelectorAll('[data-league-id]'))
                    .map(el => el.getAttribute('data-league-id'))
                    .filter(Boolean);
                if (newOrder.length === WATCH_GUIDE_LEAGUES.length) {
                    watchGuidePrefs.leaguePriority = newOrder;
                    saveWatchGuidePrefs('Updated League Priority');
                    renderWatchGuideActiveSubTab();
                }
            },
        });
    }
}

// ==========================================
// GAME DETAIL & QUAD ADD PICKER MODALS
// ==========================================

let wgActiveQuadPickerWindow = null; // { startMs, endMs } while add modal is open

function dismissQuadBoxGame(uid) {
    if (!uid) return;
    const added = Array.isArray(watchGuidePrefs.quadAddedUids) ? [...watchGuidePrefs.quadAddedUids] : [];
    const addedIdx = added.indexOf(uid);
    if (addedIdx !== -1) {
        added.splice(addedIdx, 1);
        watchGuidePrefs.quadAddedUids = added;
    } else {
        const removed = Array.isArray(watchGuidePrefs.quadRemovedUids) ? [...watchGuidePrefs.quadRemovedUids] : [];
        if (!removed.includes(uid)) removed.push(uid);
        watchGuidePrefs.quadRemovedUids = removed;
    }

    const g = watchGuideLoadedEvents.find(ev => ev.uid === uid);
    const label = g ? `${g.away.shortName} @ ${g.home.shortName}` : 'Game';
    saveWatchGuidePrefs(`Removed ${label} from Quad Box`);
    renderWatchGuideActiveSubTab();

    const modal = document.getElementById('watchguide-detail-modal');
    if (modal && !modal.classList.contains('hidden')) {
        if (wgActiveQuadPickerWindow) {
            openQuadAddGameModal(wgActiveQuadPickerWindow.startMs, wgActiveQuadPickerWindow.endMs);
        } else {
            closeWatchGuideModal();
        }
    }
}

function restoreAllQuadRemovedGames() {
    watchGuidePrefs.quadRemovedUids = [];
    saveWatchGuidePrefs('Restored removed Quad Box games');
    renderWatchGuideActiveSubTab();
    const homeSec = document.getElementById('section-home');
    if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeContentOnly === 'function') {
        renderHomeContentOnly();
    }
}

function toggleQuadAddedGame(uid) {
    if (!uid) return;
    const removed = Array.isArray(watchGuidePrefs.quadRemovedUids) ? [...watchGuidePrefs.quadRemovedUids] : [];
    const remIdx = removed.indexOf(uid);
    const g = watchGuideLoadedEvents.find(ev => ev.uid === uid);
    const label = g ? `${g.away.shortName} @ ${g.home.shortName}` : 'Game';

    if (remIdx !== -1) {
        removed.splice(remIdx, 1);
        watchGuidePrefs.quadRemovedUids = removed;
        saveWatchGuidePrefs(`Restored ${label} to Quad Box`);
    } else {
        const list = Array.isArray(watchGuidePrefs.quadAddedUids) ? [...watchGuidePrefs.quadAddedUids] : [];
        const idx = list.indexOf(uid);
        const adding = idx === -1;
        if (adding) list.push(uid);
        else list.splice(idx, 1);
        watchGuidePrefs.quadAddedUids = list;
        saveWatchGuidePrefs(adding ? `Added ${label} to open Quad Box slots` : `Removed ${label} from Quad Box`);
    }

    renderWatchGuideActiveSubTab();

    if (wgActiveQuadPickerWindow) {
        openQuadAddGameModal(wgActiveQuadPickerWindow.startMs, wgActiveQuadPickerWindow.endMs);
    } else {
        const modal = document.getElementById('watchguide-detail-modal');
        if (modal && !modal.classList.contains('hidden')) {
            openWatchGuideGameModal(uid);
        }
    }
}

function openQuadAddGameModal(startMs, endMs) {
    const modal = document.getElementById('watchguide-detail-modal');
    const titleEl = document.getElementById('watchguide-modal-title');
    const bodyEl = document.getElementById('watchguide-modal-content');
    if (!modal || !titleEl || !bodyEl) return;

    wgActiveQuadPickerWindow = { startMs, endMs };
    const tz = getActiveWatchGuideTimeZone();
    const { dayStartMs, dayEndMs } = getDayWindowBounds(watchGuideSelectedDate, tz);
    const blocks = buildQuadBoxSchedule(watchGuideLoadedEvents, dayStartMs, watchGuidePrefs, {
        includeAllLeagues: wgQuadIncludeAllLeagues,
        dayEndMs,
    });
    const activeBlock = blocks.find(b => b.startMs <= startMs && b.endMs >= endMs)
        || blocks.find(b => b.endMs > startMs && b.startMs < endMs);
    const currentBlockGames = activeBlock ? activeBlock.games : [];

    const others = getQuadBoxOtherGamesForWindow(startMs, endMs, currentBlockGames, watchGuideLoadedEvents, watchGuidePrefs);
    const addedSet = new Set(Array.isArray(watchGuidePrefs.quadAddedUids) ? watchGuidePrefs.quadAddedUids : []);
    const activeAddedInWindow = currentBlockGames.filter(p => p && p.isManualAdd);
    const openSlotsLeft = Math.max(0, 4 - currentBlockGames.length);

    const startLabel = formatTimeShortInZone(startMs, tz);
    const endLabel = endMs >= dayEndMs ? '12:00 AM' : formatTimeShortInZone(endMs, tz);

    titleEl.innerText = 'Add Games to Quad Box';
    bodyEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div class="text-xs text-slate-300 font-semibold">
                Window: <strong class="text-white">${startLabel} – ${endLabel}</strong> • Ranked by matchup importance &amp; your league order
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black border ${openSlotsLeft > 0 ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : 'bg-amber-500/15 text-amber-300 border-amber-500/40'}">
                ${openSlotsLeft} Open Slot${openSlotsLeft === 1 ? '' : 's'}
            </span>
        </div>

        <p class="text-[11px] text-slate-400">Added games stay on your Quad Box only while they are playing and only in open slots — if preferred games fill all 4 spots in another window, added games drop automatically.</p>

        ${activeAddedInWindow.length ? `
            <div class="space-y-2">
                <div class="text-[10px] font-black uppercase tracking-wider text-emerald-400">Currently Added to This Window</div>
                ${activeAddedInWindow.map(pick => {
                    const g = pick.game;
                    const cfg = WATCH_GUIDE_LEAGUE_MAP[g.league];
                    return `
                        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-2">
                            <div class="flex items-center gap-2 min-w-0">
                                <span class="px-1.5 py-0.5 rounded text-[10px] font-black border ${cfg?.badgeClass || ''}">${g.league}</span>
                                <span class="text-xs font-black text-white truncate">${g.away.rank ? `#${g.away.rank} ` : ''}${wgEscape(g.away.shortName)} @ ${g.home.rank ? `#${g.home.rank} ` : ''}${wgEscape(g.home.shortName)}</span>
                                <span class="text-[11px] text-slate-300 font-semibold">${wgEscape(g.channels.join(', '))}</span>
                            </div>
                            <button type="button" onclick="toggleQuadAddedGame('${g.uid}')" class="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-200 text-xs font-bold cursor-pointer">Remove</button>
                        </div>
                    `;
                }).join('')}
            </div>
        ` : ''}

        <div id="wg-quad-add-candidates" class="space-y-2">
            ${others.length ? others.map((item, idx) => {
                const g = item.game;
                const cfg = WATCH_GUIDE_LEAGUE_MAP[g.league];
                const isAdded = addedSet.has(g.uid);
                const gStart = formatTimeShortInZone(g.startMs, tz);
                const gEnd = formatTimeShortInZone(g.endMs, tz);
                return `
                    <div class="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div class="min-w-0 space-y-1 flex-1">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <span class="font-mono text-[10px] font-black text-slate-500">#${idx + 1}</span>
                                <span class="px-1.5 py-0.5 rounded text-[10px] font-black border ${cfg?.badgeClass || ''}">${g.league}</span>
                                ${g.isPlayoff ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black">${g.playoffTier >= 2 ? 'Playoff' : 'Bowl'}</span>` : ''}
                                <span class="text-[10px] font-bold text-slate-400">${wgEscape(item.reasons.join(' • '))}</span>
                            </div>
                            <div class="flex items-center gap-2 min-w-0">
                                ${g.away.logo ? `<img src="${g.away.logo}" alt="" class="w-5 h-5 object-contain shrink-0">` : ''}
                                <span class="text-xs sm:text-sm font-black text-white truncate">${g.away.rank ? `#${g.away.rank} ` : ''}${wgEscape(g.away.shortName)}</span>
                                <span class="text-[11px] font-bold text-slate-500">@</span>
                                ${g.home.logo ? `<img src="${g.home.logo}" alt="" class="w-5 h-5 object-contain shrink-0">` : ''}
                                <span class="text-xs sm:text-sm font-black text-white truncate">${g.home.rank ? `#${g.home.rank} ` : ''}${wgEscape(g.home.shortName)}</span>
                            </div>
                            <div class="text-[11px] text-slate-400 font-semibold flex flex-wrap gap-x-2.5 gap-y-0.5">
                                <span class="text-purple-300 font-bold">${wgEscape(g.channels.join(', '))}</span>
                                <span>${gStart} – ${gEnd}</span>
                                ${g.oddsDetails ? `<span class="font-mono">${wgEscape(g.oddsDetails)}</span>` : ''}
                            </div>
                        </div>
                        <button type="button"
                            onclick="toggleQuadAddedGame('${g.uid}')"
                            ${!isAdded && openSlotsLeft === 0 ? 'disabled' : ''}
                            class="min-h-[38px] px-3 py-1.5 rounded-xl font-bold text-xs shrink-0 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${isAdded ? 'bg-emerald-500/20 hover:bg-rose-500/25 text-emerald-200 border border-emerald-500/40' : 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm'}">
                            <i data-lucide="${isAdded ? 'check' : 'plus'}" class="w-3.5 h-3.5"></i>
                            <span>${isAdded ? 'Added' : 'Add'}</span>
                        </button>
                    </div>
                `;
            }).join('') : `<div class="p-6 text-center text-xs text-slate-400">No other watchable games are happening during ${startLabel} – ${endLabel}.</div>`}
        </div>
    `;

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderIcons();
}

function openWatchGuideGameModal(uid) {
    wgActiveQuadPickerWindow = null;
    const game = watchGuideLoadedEvents.find(g => g.uid === uid);
    const modal = document.getElementById('watchguide-detail-modal');
    const titleEl = document.getElementById('watchguide-modal-title');
    const bodyEl = document.getElementById('watchguide-modal-content');
    if (!game || !modal || !titleEl || !bodyEl) return;

    const isManuallyAdded = Array.isArray(watchGuidePrefs.quadAddedUids) && watchGuidePrefs.quadAddedUids.includes(uid);
    const isQuadDismissed = Array.isArray(watchGuidePrefs.quadRemovedUids) && watchGuidePrefs.quadRemovedUids.includes(uid);

    const tz = getActiveWatchGuideTimeZone();
    const cfg = WATCH_GUIDE_LEAGUE_MAP[game.league];
    const favMeta = getGameFavoriteMeta(game, watchGuidePrefs);
    const startStr = formatTimeShortInZone(game.startMs, tz);
    const endStr = formatTimeShortInZone(game.endMs, tz);

    titleEl.innerText = `${game.away.shortName} @ ${game.home.shortName}`;
    bodyEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2.5 py-1 rounded text-xs font-black border ${cfg?.badgeClass || ''}">${game.leagueLabel}</span>
                ${game.isPlayoff ? `<span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-xs font-black">🏆 ${game.playoffTier >= 2 ? 'Playoff' : 'Postseason Bowl'}</span>` : ''}
                ${favMeta.isFavorite ? `<span class="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-black">★ Favorite Team</span>` : ''}
            </div>
            <span class="text-xs font-bold text-slate-300">${startStr} – ${endStr}</span>
        </div>

        ${game.headline ? `<div class="p-2.5 rounded-xl bg-purple-600/15 border border-purple-500/30 text-xs font-bold text-purple-200">${wgEscape(game.headline)}</div>` : ''}

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${[
                { side: 'Away', team: game.away, isFav: favMeta.awayFav },
                { side: 'Home', team: game.home, isFav: favMeta.homeFav },
            ].map(item => `
                <div class="p-3.5 rounded-xl bg-slate-900 border ${item.isFav ? 'border-amber-400/60' : 'border-slate-800'} flex items-center justify-between gap-3">
                    <div class="flex items-center gap-2.5 min-w-0">
                        ${item.team.logo ? `<img src="${item.team.logo}" alt="" class="w-10 h-10 object-contain logo-shadow shrink-0">` : ''}
                        <div class="min-w-0">
                            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">${item.side}</div>
                            <div class="text-sm font-black text-white truncate">${item.team.rank ? `#${item.team.rank} ` : ''}${wgEscape(item.team.name)}</div>
                            ${item.team.record ? `<div class="text-xs text-slate-400 font-semibold">${wgEscape(item.team.record)}</div>` : ''}
                        </div>
                    </div>
                    ${item.team.score !== null && game.statusState !== 'pre' ? `<span class="font-mono font-black text-2xl text-white">${item.team.score}</span>` : ''}
                </div>
            `).join('')}
        </div>

        <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Where to Watch</div>
            <div class="flex flex-wrap gap-2">
                ${game.channels.map(ch => `<span class="px-3 py-1 rounded-lg bg-purple-600/20 border border-purple-500/40 text-purple-200 font-black text-xs">${wgEscape(ch)}</span>`).join('')}
            </div>
            <div class="text-xs text-slate-400 pt-1 flex flex-wrap gap-x-4 gap-y-1">
                <span>Status: <strong class="text-white">${wgEscape(game.statusDetail || game.statusState.toUpperCase())}</strong></span>
                ${game.venue ? `<span>Venue: <strong class="text-slate-200">${wgEscape(game.venue)}</strong></span>` : ''}
                ${game.oddsDetails ? `<span>Line: <strong class="text-slate-200">${wgEscape(game.oddsDetails)}</strong></span>` : ''}
                ${game.overUnder !== null ? `<span>O/U: <strong class="text-slate-200">${game.overUnder}</strong></span>` : ''}
            </div>
        </div>

        <div class="flex flex-wrap items-center justify-end gap-2">
            ${isQuadDismissed ? `
                <button type="button" onclick="toggleQuadAddedGame('${game.uid}')" class="px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/40 text-emerald-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                    <span>Restore to Quad Box</span>
                </button>
            ` : `
                <button type="button" onclick="${isManuallyAdded ? `toggleQuadAddedGame('${game.uid}')` : `dismissQuadBoxGame('${game.uid}')`}" class="px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer">
                    <i data-lucide="x" class="w-3.5 h-3.5"></i>
                    <span>Remove from Quad Box</span>
                </button>
            `}
            ${game.espnUrl ? `
                <a href="${wgEscape(game.espnUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5">
                    <span>Open on ESPN</span>
                    <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                </a>
            ` : ''}
        </div>
    `;

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderIcons();
}

function closeWatchGuideModal() {
    wgActiveQuadPickerWindow = null;
    const modal = document.getElementById('watchguide-detail-modal');
    if (modal) modal.classList.add('hidden');
    document.body.style.overflow = '';
}

function handleWatchGuideModalBackdrop(event) {
    if (event.target && event.target.id === 'watchguide-detail-modal') {
        closeWatchGuideModal();
    }
}

if (typeof document !== 'undefined') {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeWatchGuideModal();
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        WATCH_GUIDE_LEAGUES,
        STREAMING_SERVICE_OPTIONS,
        normalizeBroadcastNames,
        resolveEffectiveWatchGuideChannels,
        isStreamingChannelEnabled,
        isAllowedWatchGuideChannel,
        getChannelTierAndSort,
        sortChannels,
        normalizeWatchGuideEvent,
        packChannelSwimlanes,
        scoreGameForHour,
        buildDailyWatchGuide,
        condenseDailyWatchGuide,
        buildQuadBoxSchedule,
        canGamesShareQuadBox,
        allPairsOverlapInTime,
        scoreExtraGameForQuadSlot,
        getQuadBoxOtherGamesForWindow,
        getCollegeQuadSportIcon,
        filterWatchGuideGames,
        getDayWindowBounds,
        getDefaultWatchGuidePrefs,
    };
}
