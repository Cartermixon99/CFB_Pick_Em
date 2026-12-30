// ==========================================
// MULTI-SPORT GAMEDAY ATMOSPHERE & STADIUM BUCKET-LIST TRACKER
// ==========================================

let venuesDataset = null;
let stadiumSportFilter = 'ALL'; // 'ALL' | 'CFB' | 'NHL' | 'MLB'
let stadiumSearchQuery = '';
let selectedVenueId = null;
let stadiumMapInstance = null;
let stadiumMarkersLayer = null;
let stadiumLookupResults = [];
let stadiumListenerAttached = false;

let userBucketState = {
    visited_venues: {},
    bucket_venues: {},
    visited_games: [],
    venue_notes: {},
    home_coords: { lat: 33.9519, lng: -83.3576, label: 'Athens, GA' }, // Default home base
};

async function ensureVenuesLoaded() {
    if (!stadiumListenerAttached && typeof currentUser !== 'undefined' && currentUser && typeof db !== 'undefined') {
        stadiumListenerAttached = true;
        try {
            db.ref('bucket_list/' + currentUser).on('value', (snap) => {
                const val = snap.val();
                if (val) {
                    userBucketState = {
                        visited_venues: val.visited_venues || {},
                        bucket_venues: val.bucket_venues || {},
                        visited_games: Array.isArray(val.visited_games) ? val.visited_games : [],
                        venue_notes: val.venue_notes || {},
                        home_coords: val.home_coords || userBucketState.home_coords,
                    };
                    const sec = document.getElementById('section-stadiums');
                    if (sec && !sec.classList.contains('hidden')) {
                        if (stadiumMapInstance && document.getElementById('stadium-leaflet-map')) {
                            refreshStadiumMarkers();
                            renderStadiumStatsBanner();
                            renderVenueDetailPanel();
                            renderTicketStubsList();
                        } else {
                            renderStadiumsView();
                        }
                    }
                }
            }, () => {});
        } catch (e) {}
    } else if (!currentUser) {
        try {
            const local = JSON.parse(localStorage.getItem('stadiumBucketGuest_v1') || 'null');
            if (local) userBucketState = { ...userBucketState, ...local };
        } catch (e) {}
    }

    if (venuesDataset) return venuesDataset;
    const res = await fetch('data/venues.json');
    if (!res.ok) throw new Error(`Failed to load venues.json (${res.status})`);
    venuesDataset = await res.json();
    return venuesDataset;
}

function saveBucketListState() {
    if (typeof currentUser !== 'undefined' && currentUser && typeof db !== 'undefined') {
        db.ref('bucket_list/' + currentUser).set(userBucketState).then(() => {
            if (typeof showSaveToast === 'function') showSaveToast('Stadium Passport Saved');
        }).catch(() => {});
    } else {
        try {
            localStorage.setItem('stadiumBucketGuest_v1', JSON.stringify(userBucketState));
            if (typeof showSaveToast === 'function') showSaveToast('Saved Locally (Sign in to sync)');
        } catch (e) {}
    }
}

function haversineMiles(lat1, lng1, lat2, lng2) {
    const toRad = d => (d * Math.PI) / 180;
    const R = 3958.8;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
}

function setStadiumSportFilter(sport) {
    stadiumSportFilter = sport;
    renderStadiumsView();
}

function selectStadiumVenue(venueId) {
    selectedVenueId = venueId;
    renderVenueDetailPanel();
}

function toggleVenueStatus(venueId, statusKey) {
    if (statusKey === 'visited') {
        if (userBucketState.visited_venues[venueId]) delete userBucketState.visited_venues[venueId];
        else {
            userBucketState.visited_venues[venueId] = true;
            delete userBucketState.bucket_venues[venueId];
        }
    } else {
        if (userBucketState.bucket_venues[venueId]) delete userBucketState.bucket_venues[venueId];
        else userBucketState.bucket_venues[venueId] = true;
    }
    saveBucketListState();
    refreshStadiumMarkers();
    renderVenueDetailPanel();
    renderStadiumStatsBanner();
}

function saveVenueLogisticsNotes(venueId) {
    const parking = document.getElementById('venue-note-parking')?.value?.trim() || '';
    const food = document.getElementById('venue-note-food')?.value?.trim() || '';
    const section = document.getElementById('venue-note-section')?.value?.trim() || '';
    const rating = document.getElementById('venue-note-rating')?.value || '10';
    userBucketState.venue_notes[venueId] = { parking, food, section, rating };
    saveBucketListState();
}

async function lookupHistoricalGamesByDate() {
    const sport = document.getElementById('stadium-lookup-sport')?.value || 'CFB';
    const dateInput = document.getElementById('stadium-lookup-date')?.value || '';
    const resultsEl = document.getElementById('stadium-lookup-results');
    if (!dateInput || !resultsEl) return;

    const yyyymmdd = dateInput.replace(/-/g, '');
    const sportPaths = {
        CFB: 'football/college-football',
        NFL: 'football/nfl',
        NBA: 'basketball/nba',
        NHL: 'hockey/nhl',
        MLB: 'baseball/mlb',
    };
    const path = sportPaths[sport] || sportPaths.CFB;
    resultsEl.innerHTML = `<p class="text-xs font-bold text-purple-600 animate-pulse">Searching ESPN ${sport} scoreboard for ${dateInput}...</p>`;

    try {
        const extra = sport === 'CFB' ? '&groups=80&limit=200' : '&limit=50';
        const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${yyyymmdd}${extra}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const events = data.events || [];
        stadiumLookupResults = events.map(ev => {
            const comp = ev.competitions?.[0] || {};
            const comps = comp.competitors || [];
            const homeC = comps.find(c => c.homeAway === 'home') || comps[0] || {};
            const awayC = comps.find(c => c.homeAway === 'away') || comps[1] || {};
            const venue = comp.venue || {};
            return {
                id: ev.id,
                sport,
                date: dateInput,
                home: homeC.team?.displayName || homeC.team?.location || 'Home',
                homeShort: homeC.team?.location || homeC.team?.displayName || 'Home',
                away: awayC.team?.displayName || awayC.team?.location || 'Away',
                awayShort: awayC.team?.location || awayC.team?.displayName || 'Away',
                home_score: homeC.score ?? '-',
                away_score: awayC.score ?? '-',
                venue_name: venue.fullName || 'Unknown Venue',
                city: venue.address?.city || '',
                state: venue.address?.state || '',
                attendance: comp.attendance || null,
                weather: ev.weather?.displayValue || '',
                completed: Boolean(comp.status?.type?.completed),
                home_won: Boolean(homeC.winner),
            };
        });

        if (!stadiumLookupResults.length) {
            resultsEl.innerHTML = `<p class="text-xs text-slate-500">No ${sport} games found on ${dateInput}.</p>`;
            return;
        }

        resultsEl.innerHTML = stadiumLookupResults.map((g, i) => `
            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs">
                <div class="min-w-0">
                    <div class="font-black text-slate-900 truncate">${highlightEscape(g.away)} (${highlightEscape(String(g.away_score))}) @ ${highlightEscape(g.home)} (${highlightEscape(String(g.home_score))})</div>
                    <div class="text-[11px] text-slate-500 font-semibold">${highlightEscape(g.venue_name)}${g.attendance ? ` • Att: ${Number(g.attendance).toLocaleString()}` : ''}${g.weather ? ` • ${highlightEscape(g.weather)}` : ''}</div>
                </div>
                <button type="button" onclick="attachHistoricalTicketStub(${i})" class="min-h-[44px] px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer shrink-0 transition-all active:scale-[0.98]">+ Log Ticket Stub</button>
            </div>
        `).join('');
    } catch (err) {
        resultsEl.innerHTML = `<p class="text-xs font-bold text-rose-600">Lookup failed: ${highlightEscape(err.message)}</p>`;
    }
}

function attachHistoricalTicketStub(idx) {
    const g = stadiumLookupResults[idx];
    if (!g) return;
    const favSide = document.getElementById('stadium-fav-side')?.value || 'home';
    const matchedVenue = (venuesDataset?.venues || []).find(v =>
        v.sport === g.sport &&
        (v.name.toLowerCase() === g.venue_name.toLowerCase() || g.home.toLowerCase().includes(v.team.toLowerCase()))
    );
    const vid = matchedVenue?.venue_id || `${g.sport.toLowerCase()}_${g.venue_name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    if (matchedVenue) {
        userBucketState.visited_venues[matchedVenue.venue_id] = true;
        delete userBucketState.bucket_venues[matchedVenue.venue_id];
        selectedVenueId = matchedVenue.venue_id;
    }

    const favWon = favSide === 'home' ? g.home_won : !g.home_won;
    userBucketState.visited_games.unshift({
        id: `${g.sport}_${g.id}_${Date.now()}`,
        sport: g.sport,
        date: g.date,
        venue_id: vid,
        venue_name: g.venue_name,
        away: g.away,
        home: g.home,
        away_score: g.away_score,
        home_score: g.home_score,
        attendance: g.attendance,
        weather: g.weather,
        fav_side: favSide,
        did_fav_win: g.completed ? favWon : null,
    });
    saveBucketListState();
    refreshStadiumMarkers();
    renderStadiumStatsBanner();
    renderTicketStubsList();
    renderVenueDetailPanel();
}

function removeTicketStub(stubId) {
    userBucketState.visited_games = userBucketState.visited_games.filter(g => g.id !== stubId);
    saveBucketListState();
    renderStadiumStatsBanner();
    renderTicketStubsList();
}

function refreshStadiumMarkers() {
    if (!stadiumMapInstance || !stadiumMarkersLayer || !venuesDataset || typeof L === 'undefined') return;
    stadiumMarkersLayer.clearLayers();
    const q = stadiumSearchQuery.trim().toLowerCase();
    const list = (venuesDataset.venues || []).filter(v => {
        if (stadiumSportFilter !== 'ALL' && v.sport !== stadiumSportFilter) return false;
        if (q && !v.name.toLowerCase().includes(q) && !v.team.toLowerCase().includes(q) && !v.city.toLowerCase().includes(q)) return false;
        return true;
    });

    list.forEach(v => {
        const isVisited = Boolean(userBucketState.visited_venues[v.venue_id]);
        const isBucket = Boolean(userBucketState.bucket_venues[v.venue_id]);
        const color = isVisited ? '#10B981' : (isBucket ? '#9333EA' : '#64748B');
        const marker = L.circleMarker([v.lat, v.lng], {
            radius: isVisited || isBucket ? 8 : 6,
            fillColor: color,
            color: '#FFFFFF',
            weight: 1.5,
            opacity: 1,
            fillOpacity: 0.9,
        });
        marker.bindPopup(`
            <div style="min-width:165px;font-family:sans-serif">
                <div style="font-size:10px;font-weight:800;color:#64748B;text-transform:uppercase">${v.sport} • ${v.division}</div>
                <div style="font-size:13px;font-weight:900;color:#0F172A;margin:2px 0">${v.name}</div>
                <div style="font-size:11px;font-weight:700;color:#334155">${v.team} (${v.city}, ${v.state})</div>
                <button onclick="selectStadiumVenue('${v.venue_id}')" style="margin-top:6px;padding:4px 8px;border-radius:6px;background:#7C3AED;color:#fff;font-size:11px;font-weight:700;border:none;cursor:pointer">Inspect Venue</button>
            </div>
        `);
        marker.on('click', () => selectStadiumVenue(v.venue_id));
        marker.addTo(stadiumMarkersLayer);
    });
}

function renderStadiumStatsBanner() {
    const el = document.getElementById('stadium-stats-banner');
    if (!el || !venuesDataset) return;

    const venues = venuesDataset.venues || [];
    const byId = new Map(venues.map(v => [v.venue_id, v]));
    const visitedIds = Object.keys(userBucketState.visited_venues);
    const counts = venuesDataset.counts || { CFB: 138, NFL: 32, NBA: 30, NHL: 32, MLB: 30 };

    const visitedBySport = { CFB: 0, NFL: 0, NBA: 0, NHL: 0, MLB: 0 };
    let totalMiles = 0;
    const home = userBucketState.home_coords || { lat: 33.9519, lng: -83.3576 };
    visitedIds.forEach(id => {
        const v = byId.get(id);
        if (!v) return;
        visitedBySport[v.sport] = (visitedBySport[v.sport] || 0) + 1;
        totalMiles += Math.round(haversineMiles(home.lat, home.lng, v.lat, v.lng) * 2);
    });

    const games = userBucketState.visited_games || [];
    const wins = games.filter(g => g.did_fav_win === true).length;
    const losses = games.filter(g => g.did_fav_win === false).length;

    el.innerHTML = `
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div class="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Venues Visited</div>
                <div class="text-2xl font-black font-mono text-[#4DFFBC] mt-0.5">${visitedIds.length}<span class="text-xs text-slate-400">/${venues.length}</span></div>
                <div class="text-[11px] font-bold text-slate-400">CFB ${visitedBySport.CFB}/${counts.CFB || 0} • NFL ${visitedBySport.NFL}/${counts.NFL || 0} • NBA ${visitedBySport.NBA}/${counts.NBA || 0} • NHL ${visitedBySport.NHL}/${counts.NHL || 0} • MLB ${visitedBySport.MLB}/${counts.MLB || 0}</div>
            </div>
            <div class="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Bucket List</div>
                <div class="text-2xl font-black font-mono text-purple-400 mt-0.5">${Object.keys(userBucketState.bucket_venues).length}</div>
                <div class="text-[11px] font-bold text-slate-400">Pinned target venues</div>
            </div>
            <div class="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">In-Person Record</div>
                <div class="text-2xl font-black font-mono text-white mt-0.5">${wins}-${losses}</div>
                <div class="text-[11px] font-bold text-slate-400">${games.length} digital ticket stubs</div>
            </div>
            <div class="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Est. Miles Traveled</div>
                <div class="text-2xl font-black font-mono text-amber-400 mt-0.5">${totalMiles.toLocaleString()}</div>
                <div class="text-[11px] font-bold text-slate-400">Round-trip from ${highlightEscape(home.label || 'Home')}</div>
            </div>
        </div>
    `;
}

function renderVenueDetailPanel() {
    const el = document.getElementById('stadium-venue-detail');
    if (!el || !venuesDataset) return;
    const venues = venuesDataset.venues || [];
    const v = venues.find(x => x.venue_id === selectedVenueId) || venues[0];
    if (!v) return;

    const isVisited = Boolean(userBucketState.visited_venues[v.venue_id]);
    const isBucket = Boolean(userBucketState.bucket_venues[v.venue_id]);
    const notes = userBucketState.venue_notes[v.venue_id] || {};

    el.innerHTML = `
        <div class="space-y-3">
            <div class="flex items-start justify-between gap-2">
                <div>
                    <span class="text-[10px] font-black uppercase tracking-wider text-purple-700">${highlightEscape(v.sport)} • ${highlightEscape(v.division)}</span>
                    <h4 class="font-black text-base text-slate-900">${highlightEscape(v.name)}</h4>
                    <p class="text-xs font-bold text-slate-500">${highlightEscape(v.team)} • ${highlightEscape(v.city)}, ${highlightEscape(v.state)}${v.capacity ? ` • Cap ${Number(v.capacity).toLocaleString()}` : ''}</p>
                </div>
                ${v.logo ? `<img src="${highlightEscape(v.logo)}" alt="${highlightEscape(v.team)}" class="w-10 h-10 object-contain logo-shadow shrink-0">` : ''}
            </div>
            <div class="grid grid-cols-2 gap-2">
                <button type="button" onclick="toggleVenueStatus('${v.venue_id}', 'visited')" class="min-h-[44px] px-3 py-2 rounded-xl font-bold text-xs cursor-pointer border transition-all duration-150 active:scale-[0.98] ${isVisited ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">${isVisited ? '&#10003; Visited' : 'Mark Visited'}</button>
                <button type="button" onclick="toggleVenueStatus('${v.venue_id}', 'bucket')" class="min-h-[44px] px-3 py-2 rounded-xl font-bold text-xs cursor-pointer border transition-all duration-150 active:scale-[0.98] ${isBucket ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">${isBucket ? '&#9733; On Bucket List' : '+ Bucket List'}</button>
            </div>
            <div class="border-t border-slate-100 pt-3 space-y-2">
                <p class="text-[10px] font-black uppercase tracking-wider text-slate-500">Tailgate &amp; Gameday Logistics Notes</p>
                <input id="venue-note-parking" type="text" value="${highlightEscape(notes.parking || '')}" placeholder="Best parking lot / transit..." class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-semibold">
                <input id="venue-note-food" type="text" value="${highlightEscape(notes.food || '')}" placeholder="Must-eat spot / tailgate..." class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-semibold">
                <div class="flex gap-2">
                    <input id="venue-note-section" type="text" value="${highlightEscape(notes.section || '')}" placeholder="Favorite section / seat view..." class="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-semibold">
                    <select id="venue-note-rating" aria-label="Atmosphere rating" class="px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-bold">
                        ${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(n => `<option value="${n}" ${String(notes.rating || '10') === String(n) ? 'selected' : ''}>${n}/10</option>`).join('')}
                    </select>
                </div>
                <button type="button" onclick="saveVenueLogisticsNotes('${v.venue_id}')" class="w-full min-h-[44px] py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer transition-all active:scale-[0.98]">Save Venue Notes</button>
            </div>
        </div>
    `;
}

function renderTicketStubsList() {
    const el = document.getElementById('stadium-ticket-stubs');
    if (!el) return;
    const games = userBucketState.visited_games || [];
    if (!games.length) {
        el.innerHTML = renderEmptyState('No Ticket Stubs Yet', 'Pick a date above to attach an official ESPN box score as a digital ticket stub.', 'ticket');
        renderIcons();
        return;
    }

    el.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${games.map(g => `
        <div class="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-4 shadow-xs relative overflow-hidden">
            <div class="flex items-center justify-between gap-2 mb-1.5">
                <span class="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-black uppercase">${highlightEscape(g.sport)} • ${highlightEscape(g.date)}</span>
                <div class="flex items-center gap-2">
                    ${g.did_fav_win !== null ? `<span class="px-2 py-0.5 rounded text-[10px] font-black uppercase ${g.did_fav_win ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${g.did_fav_win ? 'IN-PERSON W' : 'IN-PERSON L'}</span>` : ''}
                    <button type="button" onclick="removeTicketStub('${highlightEscape(g.id)}')" class="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded text-slate-400 hover:text-rose-600 text-sm font-black cursor-pointer" title="Remove stub" aria-label="Remove stub">&times;</button>
                </div>
            </div>
            <div class="font-black text-sm text-slate-900">${highlightEscape(g.away)} <span class="font-mono text-purple-700">${highlightEscape(String(g.away_score))}</span> @ ${highlightEscape(g.home)} <span class="font-mono text-purple-700">${highlightEscape(String(g.home_score))}</span></div>
            <div class="text-xs font-semibold text-slate-500 mt-1">${highlightEscape(g.venue_name)}${g.attendance ? ` • Att: ${Number(g.attendance).toLocaleString()}` : ''}${g.weather ? ` • ${highlightEscape(g.weather)}` : ''}</div>
        </div>
    `).join('')}</div>`;
    renderIcons();
}

async function renderStadiumsView() {
    const container = document.getElementById('section-stadiums');
    if (!container) return;

    if (!venuesDataset) {
        container.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm font-bold text-slate-500">Loading 260+ CFB, NFL, NBA, NHL &amp; MLB stadiums...</div>`;
        try {
            await ensureVenuesLoaded();
        } catch (err) {
            container.innerHTML = renderEmptyState('Stadiums Catalog Unavailable', 'Run scripts/build_venues_catalog.py to generate data/venues.json.', 'map-pin');
            renderIcons();
            return;
        }
    }

    container.innerHTML = `
        <div class="space-y-4">
            <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white shadow-sm space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p class="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Multi-Sport Passport</p>
                        <h2 class="text-lg sm:text-xl font-black">Gameday Atmosphere &amp; Stadium Bucket-List</h2>
                    </div>
                    <div class="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto no-scrollbar max-w-full">
                        ${['ALL', 'CFB', 'NFL', 'NBA', 'NHL', 'MLB'].map(sp => `<button type="button" onclick="setStadiumSportFilter('${sp}')" class="min-h-[40px] px-3 py-1.5 rounded-lg font-bold text-xs cursor-pointer transition-all active:scale-[0.98] shrink-0 ${stadiumSportFilter === sp ? 'bg-purple-600 text-white' : 'text-slate-300 hover:text-white'}">${sp}</button>`).join('')}
                    </div>
                </div>
                <div id="stadium-stats-banner"></div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div class="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-xs space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-3 text-[11px] font-bold text-slate-600">
                            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Visited</span>
                            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-purple-600 inline-block"></span> Bucket List</span>
                            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block"></span> Unvisited</span>
                        </div>
                        <input type="search" value="${highlightEscape(stadiumSearchQuery)}" oninput="stadiumSearchQuery=this.value; refreshStadiumMarkers();" placeholder="Filter stadium, team, city..." class="w-full sm:w-48 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-semibold">
                    </div>
                    <div id="stadium-leaflet-map" class="w-full h-80 sm:h-96 rounded-xl border border-slate-200 z-0"></div>
                </div>
                <div id="stadium-venue-detail" class="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs"></div>
            </div>

            <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
                <div>
                    <h3 class="font-black text-base text-slate-900">Historical Game Lookup &amp; Auto-Populated Ticket Stubs</h3>
                    <p class="text-xs text-slate-500">Pick a sport and date to pull official ESPN box scores, attendance, and weather into your passport.</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <select id="stadium-lookup-sport" aria-label="Lookup sport" class="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-bold">
                        <option value="CFB">CFB</option>
                        <option value="NFL">NFL</option>
                        <option value="NBA">NBA</option>
                        <option value="NHL">NHL</option>
                        <option value="MLB">MLB</option>
                    </select>
                    <input id="stadium-lookup-date" type="date" value="2026-10-17" class="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-bold">
                    <select id="stadium-fav-side" aria-label="Rooting side" class="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-xs font-bold">
                        <option value="home">Rooted for Home</option>
                        <option value="away">Rooted for Away</option>
                    </select>
                    <button type="button" onclick="lookupHistoricalGamesByDate()" class="min-h-[44px] px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer transition-all active:scale-[0.98]">Find Games</button>
                </div>
                <div id="stadium-lookup-results" class="space-y-2"></div>
            </div>

            <div class="space-y-2">
                <h3 class="font-black text-base text-white px-1">My Digital Ticket Stubs</h3>
                <div id="stadium-ticket-stubs"></div>
            </div>
        </div>
    `;

    // Initialize Leaflet map cleanly
    if (stadiumMapInstance) {
        try { stadiumMapInstance.remove(); } catch (e) {}
        stadiumMapInstance = null;
    }
    const mapEl = document.getElementById('stadium-leaflet-map');
    if (mapEl && typeof L !== 'undefined') {
        stadiumMapInstance = L.map(mapEl).setView([38.5, -95.5], 4);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 18,
        }).addTo(stadiumMapInstance);
        stadiumMarkersLayer = L.layerGroup().addTo(stadiumMapInstance);
        refreshStadiumMarkers();
        setTimeout(() => { try { stadiumMapInstance.invalidateSize(); } catch (e) {} }, 150);
    }

    renderStadiumStatsBanner();
    renderVenueDetailPanel();
    renderTicketStubsList();
    renderIcons();
}
