// ==========================================
// REUSABLE UI COMPONENT RENDER HELPERS
// ==========================================

/**
 * 1. Standardized Team Logo Renderer
 * Displays official ESPN team logo with bright pop-shadow or high-contrast fallback initials circle.
 */
function renderTeamLogo(team, sizeClass = 'w-7 h-7', customClass = '') {
    if (!team) return `<span class="${sizeClass} rounded-full bg-slate-700/50 inline-block shrink-0 ${customClass}"></span>`;
    
    const logoUrl = (typeof teamLogos !== 'undefined' && teamLogos[team]) ? teamLogos[team] : null;
    if (logoUrl) {
        return `<img src="${logoUrl}" alt="${highlightEscape(team)} logo" class="${sizeClass} object-contain logo-shadow shrink-0 ${customClass}">`;
    }
    
    // Contrast-aware fallback circle
    let colors = { primary: '#1E293B', secondary: '#F8FAFC' };
    if (typeof getActiveColors === 'function') {
        const activeColors = getActiveColors();
        if (activeColors && activeColors[team]) colors = activeColors[team];
    } else if (typeof cfbColors !== 'undefined' && cfbColors[team]) {
        colors = cfbColors[team];
    }
    
    const initial = team.charAt(0).toUpperCase();
    return `<div class="${sizeClass} rounded-full shrink-0 flex items-center justify-center font-black text-xs ${customClass}" style="background-color: ${colors.primary}; color: ${colors.secondary}; border: 1px solid rgba(0,0,0,0.15)">${initial}</div>`;
}

/**
 * 2. Standardized Team Badge (Logo + Name + Optional Rank/Record)
 */
function renderTeamBadge(team, options = {}) {
    const { rank = null, record = null, logoSize = 'w-6 h-6', textClass = 'text-sm font-bold text-slate-800' } = options;
    const rankPrefix = rank ? `<span class="text-xs font-black text-purple-600 mr-1">#${rank}</span>` : '';
    const recordSub = record ? `<span class="text-[11px] font-semibold text-slate-500 block leading-none mt-0.5">${record}</span>` : '';
    const logoHtml = renderTeamLogo(team, logoSize);
    
    return `
        <div class="flex items-center gap-2 min-w-0">
            ${logoHtml}
            <div class="min-w-0">
                <div class="${textClass} truncate">${rankPrefix}${highlightEscape(team)}</div>
                ${recordSub}
            </div>
        </div>
    `;
}

/**
 * 3. Standardized Result Badge (Win / Loss / Push)
 */
function renderResultBadge(result) {
    const res = String(result || '').toLowerCase();
    if (res === 'win' || res === 'w') {
        return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#d1fae5] text-[#059669] border border-[#a7f3d0]">WIN</span>`;
    }
    if (res === 'loss' || res === 'l') {
        return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#fee2e2] text-[#DC2626] border border-[#fecaca]">LOSS</span>`;
    }
    if (res === 'push' || res === 'p') {
        return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-200 text-slate-700 border border-slate-300">PUSH</span>`;
    }
    return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500">PENDING</span>`;
}

/**
 * 4. Standardized Odds Pill (Spread, Over/Under, Moneyline)
 */
function renderOddsPill(label, value, isSelected = false) {
    if (value === undefined || value === null || value === '') return '';
    const activeClass = isSelected ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700';
    return `<span class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-mono font-bold transition-all ${activeClass}"><span class="text-[10px] font-sans font-semibold opacity-70">${label}</span>${value}</span>`;
}

/**
 * 5. Game Info / Match Insights Button
 * Opens the ESPN Game Insights modal (FPI, efficiencies, rankings, offense/defense breakdowns).
 */
function renderGameInfoBtn(gameKey, isFutureWeek = false, options = {}) {
    const { label = 'Info', size = 'sm', customClass = '' } = options;
    const encodedKey = encodeURIComponent(gameKey || '');
    const padding = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
    return `
        <button type="button" 
            onclick="generateInsights('${encodedKey}', ${Boolean(isFutureWeek)})" 
            aria-label="View game info and match insights" 
            title="Open ESPN Game Insights" 
            class="${padding} bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 rounded font-bold transition-colors border border-slate-200 shadow-xs flex items-center gap-1 cursor-pointer shrink-0 ${customClass}">
            <i data-lucide="bar-chart-2" class="w-3.5 h-3.5 text-blue-600"></i>
            <span>${label}</span>
        </button>
    `;
}

/**
 * 6. Game Summary / Boxscore Button
 * Opens the ESPN In-Game Boxscore & Stats modal.
 */
function renderGameSummaryBtn(gameKey, options = {}) {
    const { label = 'Summary', size = 'sm', customClass = '' } = options;
    const encodedKey = encodeURIComponent(gameKey || '');
    const padding = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
    return `
        <button type="button" 
            onclick="openGameSummary('${encodedKey}')" 
            aria-label="View game summary and boxscore" 
            title="Open ESPN Game Stats & Box Score" 
            class="${padding} bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 rounded font-bold transition-colors border border-slate-200 shadow-xs flex items-center gap-1 cursor-pointer shrink-0 ${customClass}">
            <i data-lucide="activity" class="w-3.5 h-3.5 text-blue-600"></i>
            <span>${label}</span>
        </button>
    `;
}

/**
 * 7. Live Score Display Pill
 * High-contrast live game score chip for home/away teams.
 */
function renderScorePill(score, options = {}) {
    if (score === undefined || score === null || score === '') return '';
    const { customClass = '' } = options;
    return `<span class="font-mono font-black text-sm sm:text-base px-2 py-0.5 rounded bg-black/30 text-white shadow-inner shrink-0 ${customClass}">${score}</span>`;
}

/**
 * 8. Game Status Badge
 * Visual status indicator for Live (pulsing red dot), Final, or Scheduled games.
 */
function renderGameStatusBadge(statusState, statusDetail = '', options = {}) {
    const state = String(statusState || '').toLowerCase();
    const detail = (statusDetail || '').trim();
    
    if (state === 'in') {
        return `
            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-600 border border-red-200">
                <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                <span>LIVE ${detail ? `• ${detail}` : ''}</span>
            </span>
        `;
    }
    if (state === 'post' || detail.toLowerCase().includes('final')) {
        return `
            <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-200 text-slate-700 border border-slate-300">
                ${detail || 'FINAL'}
            </span>
        `;
    }
    return `
        <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500">
            ${detail || 'SCHEDULED'}
        </span>
    `;
}

/**
 * 9. Matchup Predictor / Probability Bar
 * Renders an interactive win-probability / FPI split bar between two teams.
 */
function renderMatchupPredictorBar(teamA, teamB, probA, probB, options = {}) {
    const pA = Math.round(Number(probA) || 50);
    const pB = 100 - pA;
    const { label = 'FPI Predictor', borderClass = 'border-slate-200' } = options;
    
    let colorA = '#2563EB';
    let colorB = '#DC2626';
    if (typeof getActiveColors === 'function') {
        const colors = getActiveColors();
        if (colors[teamA]) colorA = colors[teamA].primary;
        if (colors[teamB]) colorB = colors[teamB].primary;
    }
    
    return `
        <div class="w-full mt-2 pt-2 border-t ${borderClass}">
            <div class="flex justify-between text-[10px] font-black uppercase tracking-wider mb-1 text-slate-500">
                <span>${pA}% ${highlightEscape(teamA)}</span>
                <span class="flex items-center gap-1"><i data-lucide="bar-chart-2" class="w-3 h-3 text-blue-600"></i> ${label}</span>
                <span>${pB}% ${highlightEscape(teamB)}</span>
            </div>
            <div class="w-full h-1.5 rounded-sm flex overflow-hidden bg-slate-100 shadow-inner">
                <div style="width: ${pA}%; background-color: ${colorA};"></div>
                <div style="width: ${pB}%; background-color: ${colorB};"></div>
            </div>
        </div>
    `;
}

/**
 * 10. Standardized Empty State Card
 * Displayed when picks, matchups, submissions, or search results are empty.
 */
function renderEmptyState(title, subtitle = '', icon = 'inbox') {
    return `
        <div class="text-center p-8 bg-white border border-slate-200/80 rounded-xl my-3 shadow-xs">
            <div class="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-2.5 shadow-inner">
                <i data-lucide="${icon}" class="w-5 h-5"></i>
            </div>
            <h4 class="text-sm font-black text-slate-800 tracking-wide">${title}</h4>
            ${subtitle ? `<p class="text-xs text-slate-500 font-medium mt-1">${subtitle}</p>` : ''}
        </div>
    `;
}

/**
 * 11. Progress Bar Component
 * Displays a labeled progress bar with fraction and percentage (e.g. Picks completed, bankroll).
 */
function renderProgressBar(current, total, options = {}) {
    const cur = Number(current) || 0;
    const tot = Number(total) || 1;
    const pct = Math.min(100, Math.round((cur / tot) * 100));
    const { label = 'Progress', colorClass = 'bg-purple-600' } = options;
    
    return `
        <div class="w-full">
            <div class="flex justify-between items-center text-xs font-bold text-slate-600 mb-1">
                <span>${label}</span>
                <span class="font-mono">${cur} / ${tot} (${pct}%)</span>
            </div>
            <div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden shadow-inner">
                <div class="${colorClass} h-2 rounded-full transition-all duration-300" style="width: ${pct}%"></div>
            </div>
        </div>
    `;
}

/**
 * 12. Community Consensus Bar Component
 * Displays the split of league / community picks between away and home teams.
 */
function renderConsensusBar(awayTeam, homeTeam, stats, options = {}) {
    const { awayCount = 0, homeCount = 0, total = 0, awayPct = 0, homePct = 0 } = stats || {};
    const { borderClass = 'border-slate-100', showEmpty = true } = options;

    if (!total || total <= 0) {
        if (!showEmpty) return '';
        return `
            <div class="w-full mt-2 pt-2 border-t ${borderClass} flex items-center justify-between text-[11px] text-slate-400 font-semibold px-0.5">
                <span class="flex items-center gap-1.5 text-slate-400">
                    <i data-lucide="users" class="w-3.5 h-3.5 text-purple-500 opacity-80"></i>
                    <span class="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">League Consensus</span>
                </span>
                <span class="italic text-[10px] text-slate-400">No picks submitted yet</span>
            </div>
        `;
    }

    let awayColor = '#475569';
    let homeColor = '#0F172A';
    if (typeof getActiveColors === 'function') {
        const colors = getActiveColors();
        if (colors && colors[awayTeam] && colors[awayTeam].primary) awayColor = colors[awayTeam].primary;
        if (colors && colors[homeTeam] && colors[homeTeam].primary) homeColor = colors[homeTeam].primary;
    }

    // Guard against identical colors blending together
    if (awayColor.toLowerCase() === homeColor.toLowerCase()) {
        awayColor = '#6366F1';
        homeColor = '#0F172A';
    }

    const awayIsFav = awayPct > homePct;
    const homeIsFav = homePct > awayPct;

    return `
        <div class="w-full mt-2.5 pt-2 border-t ${borderClass}">
            <div class="flex justify-between items-center text-[10px] mb-1 font-bold">
                <!-- Away team consensus -->
                <div class="flex items-center gap-1 min-w-0">
                    <span class="font-black text-xs ${awayIsFav ? 'text-purple-700 font-extrabold' : 'text-slate-600'}">${awayPct}%</span>
                    <span class="text-slate-600 truncate max-w-[85px] sm:max-w-[130px]">${highlightEscape(awayTeam)}</span>
                    <span class="text-[9px] text-slate-400 font-mono">(${awayCount})</span>
                </div>

                <!-- Center League Picks indicator -->
                <div class="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-black text-[9px] uppercase tracking-wider shrink-0 shadow-2xs">
                    <i data-lucide="users" class="w-3 h-3 text-purple-600"></i>
                    <span>${total} ${total === 1 ? 'Pick' : 'Picks'}</span>
                </div>

                <!-- Home team consensus -->
                <div class="flex items-center gap-1 min-w-0 justify-end">
                    <span class="text-[9px] text-slate-400 font-mono">(${homeCount})</span>
                    <span class="text-slate-600 truncate max-w-[85px] sm:max-w-[130px] text-right">${highlightEscape(homeTeam)}</span>
                    <span class="font-black text-xs ${homeIsFav ? 'text-purple-700 font-extrabold' : 'text-slate-600'}">${homePct}%</span>
                </div>
            </div>

            <!-- Two-tone split progress bar -->
            <div class="w-full h-1.5 rounded-full flex overflow-hidden bg-slate-200 shadow-inner">
                <div style="width: ${awayPct}%; background-color: ${awayColor}; transition: width 0.3s ease;" title="${highlightEscape(awayTeam)}: ${awayPct}% (${awayCount} picks)"></div>
                <div style="width: ${homePct}%; background-color: ${homeColor}; transition: width 0.3s ease;" title="${highlightEscape(homeTeam)}: ${homePct}% (${homeCount} picks)"></div>
            </div>
        </div>
    `;
}

/**
 * 13. Upset Alert Badge Component
 * Displays a vibrant pulsing badge when an underdog leads in a live game,
 * or an upset badge when an underdog pulls off the victory.
 */
function renderUpsetAlertBadge(game, options = {}) {
    if (typeof checkUpsetAlert !== 'function') return '';
    const upsetInfo = checkUpsetAlert(game);
    if (!upsetInfo.isUpsetAlert && !upsetInfo.isUpsetFinal) return '';

    const { size = 'sm', customClass = '', showFinal = true } = options;
    const pad = size === 'xs' ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]';

    if (upsetInfo.isUpsetAlert) {
        const isCritical = upsetInfo.severity === 'critical';
        const colorClasses = isCritical 
            ? 'bg-rose-50 text-rose-600 border-rose-300 shadow-rose-100 ring-1 ring-rose-400/50' 
            : 'bg-amber-50 text-amber-700 border-amber-300 shadow-amber-100 ring-1 ring-amber-400/40';
        const iconName = isCritical ? 'flame' : 'alert-triangle';
        const iconColor = isCritical ? 'text-rose-600 fill-rose-500' : 'text-amber-600';

        return `
            <span class="inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider border animate-pulse shadow-xs shrink-0 ${colorClasses} ${customClass}" 
                title="${highlightEscape(upsetInfo.underdog)} leads ${highlightEscape(upsetInfo.favorite)} by ${upsetInfo.dogLead} (${upsetInfo.dogScore}-${upsetInfo.favScore})">
                <i data-lucide="${iconName}" class="w-3 h-3 ${iconColor}"></i>
                <span>UPSET ALERT • ${highlightEscape(upsetInfo.underdog)} +${upsetInfo.dogLead}</span>
            </span>
        `;
    }

    if (upsetInfo.isUpsetFinal && showFinal) {
        return `
            <span class="inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-300 shadow-xs shrink-0 ${customClass}" 
                title="${highlightEscape(upsetInfo.underdog)} defeated ${highlightEscape(upsetInfo.favorite)} (${upsetInfo.dogScore}-${upsetInfo.favScore})">
                <i data-lucide="zap" class="w-3 h-3 text-amber-600 fill-amber-500"></i>
                <span>UPSET • ${highlightEscape(upsetInfo.underdog)}</span>
            </span>
        `;
    }

    return '';
}

// ==========================================
// 14. SPECIAL GAME BADGES ENGINE
// ==========================================

const cfbRivalryDatabase = {
    // Top Named Rivalries (Specific Rivalry Name exists)
    "Michigan vs Ohio State": { rivalryName: "The Game" },
    "Alabama vs Auburn": { rivalryName: "Iron Bowl", trophyName: "Foy-ODK Trophy" },
    "Oklahoma vs Texas": { rivalryName: "Red River Rivalry", trophyName: "Golden Hat" },
    "Mississippi State vs Ole Miss": { rivalryName: "Egg Bowl", trophyName: "Golden Egg" },
    "Army vs Navy": { rivalryName: "Army-Navy Game" },
    "Georgia vs Georgia Tech": { rivalryName: "Clean, Old-Fashioned Hate", trophyName: "Governor's Cup" },
    "Florida vs Georgia": { rivalryName: "Cocktail Party", trophyName: "Okefenokee Oar" },
    "BYU vs Utah": { rivalryName: "Holy War", trophyName: "Beehive Boot" },
    "Oregon vs Oregon State": { rivalryName: "Civil War", trophyName: "Platypus Trophy" },
    "Washington vs Washington State": { rivalryName: "Apple Cup", trophyName: "Apple Cup" },
    "UCLA vs USC": { rivalryName: "Battle for Los Angeles", trophyName: "Victory Bell" },
    "California vs Stanford": { rivalryName: "Big Game", trophyName: "Stanford Axe" },
    "Pitt vs West Virginia": { rivalryName: "Backyard Brawl" },
    "Pittsburgh vs West Virginia": { rivalryName: "Backyard Brawl" },
    "Baylor vs TCU": { rivalryName: "The Revivalry" },
    "SMU vs TCU": { rivalryName: "Battle for the Iron Skillet", trophyName: "Iron Skillet" },
    "Oklahoma vs Oklahoma State": { rivalryName: "Bedlam", trophyName: "Bedlam Bell" },
    "Arizona vs Arizona State": { rivalryName: "Duel in the Desert", trophyName: "Territorial Cup" },
    "Colorado vs Colorado State": { rivalryName: "Rocky Mountain Showdown", trophyName: "Centennial Trophy" },
    "Kansas vs Missouri": { rivalryName: "Border War", trophyName: "Indian War Drum" },
    "Kansas vs Kansas State": { rivalryName: "Sunflower Showdown", trophyName: "Governor's Cup" },
    "Clemson vs South Carolina": { rivalryName: "Palmetto Bowl", trophyName: "Hardee's Trophy" },
    "Florida vs Florida State": { rivalryName: "Sunshine Showdown", trophyName: "Florida Cup" },
    "Florida State vs Miami": { rivalryName: "Miami-FSU Rivalry" },
    "Florida vs Miami": { rivalryName: "Battle for the Canoe", trophyName: "Seminole War Canoe" },
    "Virginia vs Virginia Tech": { rivalryName: "Commonwealth Clash", trophyName: "Commonwealth Cup" },
    "Kentucky vs Louisville": { rivalryName: "Governor's Cup", trophyName: "Governor's Cup" },
    "Alabama vs Tennessee": { rivalryName: "Third Saturday in October" },
    "Auburn vs Georgia": { rivalryName: "Deep South's Oldest Rivalry" },
    "LSU vs Ole Miss": { rivalryName: "Magnolia Bowl", trophyName: "Magnolia Bowl Trophy" },
    "Arkansas vs Texas": { rivalryName: "Southwest Classic Rivalry" },
    "Arkansas vs Texas A&M": { rivalryName: "Southwest Classic" },
    "Texas vs Texas A&M": { rivalryName: "Lone Star Showdown" },
    "Arkansas vs Missouri": { rivalryName: "Battle Line Rivalry", trophyName: "Battle Line Trophy" },
    "Appalachian State vs Georgia Southern": { rivalryName: "Deeper Than Hate" },
    "South Florida vs UCF": { rivalryName: "War on I-4" },
    "Memphis vs Ole Miss": { rivalryName: "Mid-South Rivalry" },
    "Middle Tennessee vs Western Kentucky": { rivalryName: "100 Miles of Hate" },
    "Louisiana vs Louisiana-Monroe": { rivalryName: "Battle on the Bayou" },
    "Georgia Southern vs Georgia State": { rivalryName: "Modern Day Hate" },
    "Bowling Green vs Toledo": { rivalryName: "Battle of I-75", trophyName: "Peace Pipe" },
    "Miami (OH) vs Ohio": { rivalryName: "Battle of the Bricks" },
    "New Mexico vs New Mexico State": { rivalryName: "Rio Grande Rivalry" },
    "Duke vs North Carolina": { rivalryName: "Battle for the Victory Bell", trophyName: "Victory Bell" },
    "North Carolina vs Virginia": { rivalryName: "South's Oldest Rivalry" },
    "Penn State vs Pitt": { rivalryName: "Keystone Classic" },
    "Penn State vs Pittsburgh": { rivalryName: "Keystone Classic" },
    "Colorado vs Nebraska": { rivalryName: "Colorado-Nebraska Rivalry" },
    "Colorado vs Utah": { rivalryName: "Rumble in the Rockies" },
    "Notre Dame vs USC": { rivalryName: "Jeweled Shillelagh Rivalry", trophyName: "Jeweled Shillelagh" },
    "Boston College vs Notre Dame": { rivalryName: "Holy War", trophyName: "Ireland Trophy" },
    "Tennessee vs Vanderbilt": { rivalryName: "Tennessee-Vanderbilt Rivalry" },
    "Kentucky vs Tennessee": { rivalryName: "Battle for the Beer Barrel" },

    // Trophy Games (No separate famous rivalry name -> "Battle for the {Trophy Name}")
    "Indiana vs Purdue": { trophyName: "Old Oaken Bucket" },
    "Minnesota vs Wisconsin": { trophyName: "Paul Bunyan's Axe" },
    "Michigan vs Minnesota": { trophyName: "Little Brown Jug" },
    "Iowa vs Minnesota": { trophyName: "Floyd of Rosedale" },
    "Iowa vs Wisconsin": { trophyName: "Heartland Trophy" },
    "Iowa vs Nebraska": { trophyName: "Heroes Trophy" },
    "Iowa vs Iowa State": { trophyName: "Cy-Hawk Trophy" },
    "Illinois vs Northwestern": { trophyName: "Land of Lincoln Trophy" },
    "Illinois vs Purdue": { trophyName: "Purdue Cannon" },
    "Michigan State vs Penn State": { trophyName: "Land Grant Trophy" },
    "Indiana vs Michigan State": { trophyName: "Old Brass Spittoon" },
    "Michigan vs Michigan State": { trophyName: "Paul Bunyan Trophy" },
    "Michigan State vs Notre Dame": { trophyName: "Megaphone Trophy" },
    "Notre Dame vs Purdue": { trophyName: "Shillelagh Trophy" },
    "Notre Dame vs Stanford": { trophyName: "Legends Trophy" },
    "Arkansas vs LSU": { trophyName: "Golden Boot" },
    "Texas vs Texas Tech": { trophyName: "Chancellor's Spurs" },
    "Nevada vs UNLV": { trophyName: "Fremont Cannon" },
    "Cincinnati vs Louisville": { trophyName: "Keg of Nails" },
    "Air Force vs Navy": { trophyName: "Commander-in-Chief's Trophy" },
    "Air Force vs Army": { trophyName: "Commander-in-Chief's Trophy" },
    "Boise State vs Fresno State": { trophyName: "Milk Can" },
    "North Texas vs SMU": { trophyName: "Safeway Bowl" },
    "Colorado State vs Wyoming": { trophyName: "Bronze Boot" },
    "Utah State vs Wyoming": { trophyName: "Bridger's Rifle" },
    "Hawaii vs Wyoming": { trophyName: "Paniolo Trophy" },
    "Fresno State vs San Jose State": { trophyName: "Valley Trophy" },
    "BYU vs Utah State": { trophyName: "Old Wagon Wheel" },
    "Akron vs Kent State": { trophyName: "Wagon Wheel" },
    "Marshall vs Ohio": { trophyName: "Bell" },
    "Ball State vs Northern Illinois": { trophyName: "Bronze Stalk Trophy" },
    "Central Michigan vs Western Michigan": { trophyName: "Victory Cannon" },
    "Florida State vs Virginia": { trophyName: "Jefferson-Eppes Trophy" },
    "Boston College vs Clemson": { trophyName: "O'Rourke-McFadden Trophy" },
    "Memphis vs UAB": { trophyName: "Bones" },
    "South Alabama vs Troy": { trophyName: "Belt" },
    "Houston vs Rice": { trophyName: "Bayou Bucket" },
    "Illinois vs Missouri": { trophyName: "Arch Trophy" },
    "Cincinnati vs Miami (OH)": { trophyName: "Victory Bell" },

    // Famous Rivalries with No Unique Name or Trophy -> "RIVALRY"
    "NC State vs North Carolina": { isRivalry: true },
    "Duke vs NC State": { isRivalry: true },
    "Duke vs Wake Forest": { isRivalry: true },
    "North Carolina vs Wake Forest": { isRivalry: true },
    "NC State vs Wake Forest": { isRivalry: true },
    "Auburn vs LSU": { isRivalry: true },
    "LSU vs Texas A&M": { isRivalry: true },
    "Georgia vs South Carolina": { isRivalry: true },
    "Florida vs Tennessee": { isRivalry: true },
    "Georgia vs Tennessee": { isRivalry: true },
    "Ohio State vs Penn State": { isRivalry: true },
    "Nebraska vs Oklahoma": { isRivalry: true },
    "Maryland vs Penn State": { isRivalry: true },
    "Rutgers vs Princeton": { isRivalry: true },
    "Clemson vs Georgia Tech": { isRivalry: true },
    "Clemson vs Florida State": { isRivalry: true },
    "Notre Dame vs Michigan": { isRivalry: true },

    // NFL Major Rivalries
    "Chicago Bears vs Green Bay Packers": { rivalryName: "NFL's Oldest Rivalry" },
    "Green Bay Packers vs Minnesota Vikings": { rivalryName: "Border Battle" },
    "Cincinnati Bengals vs Cleveland Browns": { rivalryName: "Battle of Ohio" },
    "Cleveland Browns vs Pittsburgh Steelers": { rivalryName: "Turnpike Rivalry" },
    "Baltimore Ravens vs Pittsburgh Steelers": { isRivalry: true },
    "Dallas Cowboys vs Philadelphia Eagles": { isRivalry: true },
    "Dallas Cowboys vs Washington Commanders": { isRivalry: true },
    "Dallas Cowboys vs New York Giants": { isRivalry: true },
    "New York Giants vs Philadelphia Eagles": { isRivalry: true },
    "Kansas City Chiefs vs Las Vegas Raiders": { isRivalry: true },
    "San Francisco 49ers vs Seattle Seahawks": { isRivalry: true },
    "Los Angeles Rams vs San Francisco 49ers": { isRivalry: true },
    "Atlanta Falcons vs New Orleans Saints": { isRivalry: true },
    "New England Patriots vs New York Jets": { isRivalry: true },
    "Denver Broncos vs Las Vegas Raiders": { isRivalry: true },
    "Denver Broncos vs Kansas City Chiefs": { isRivalry: true }
};

function normalizeRivalryTeam(name) {
    if (!name) return "";
    let clean = (typeof cleanTeamName === 'function') ? cleanTeamName(name) : String(name).trim();
    if (typeof teamNameMapper !== 'undefined' && teamNameMapper[clean]) {
        clean = teamNameMapper[clean];
    }
    const aliases = {
        'Mississippi': 'Ole Miss',
        'Pittsburgh': 'Pitt',
        'Southern California': 'USC',
        'Texas Christian': 'TCU',
        'Central Florida': 'UCF',
        'Southern Methodist': 'SMU',
        'Louisiana State': 'LSU',
        'Pennsylvania State': 'Penn State',
        'North Carolina State': 'NC State',
        'Miami (FL)': 'Miami',
        'Miami Florida': 'Miami',
        'San José State': 'San Jose State',
        'Hawai\'i': 'Hawaii',
        'Massachusetts': 'UMass',
        'Brigham Young': 'BYU',
        'UT San Antonio': 'UTSA',
        'Texas-San Antonio': 'UTSA',
        'Texas-El Paso': 'UTEP',
        'Ohio St': 'Ohio State',
        'Penn St': 'Penn State',
        'Mich State': 'Michigan State',
        'Mich St': 'Michigan State',
        'Fla State': 'Florida State',
        'Fla St': 'Florida State',
        'Wash State': 'Washington State',
        'Wash St': 'Washington State',
        'Oregon St': 'Oregon State',
        'Miss State': 'Mississippi State',
        'Miss St': 'Mississippi State',
        'Okla State': 'Oklahoma State',
        'Okla St': 'Oklahoma State',
        'Kansas St': 'Kansas State',
        'Ariz State': 'Arizona State',
        'Ariz St': 'Arizona State',
        'Colo State': 'Colorado State',
        'Colo St': 'Colorado State',
        'Georgia St': 'Georgia State',
        'Fresno St': 'Fresno State',
        'Boise St': 'Boise State',
        'San Diego St': 'San Diego State',
        'Utah St': 'Utah State',
        'N.C. State': 'NC State',
        'Bowling Green St': 'Bowling Green',
        'Bowling Green State': 'Bowling Green'
    };
    if (aliases[clean]) clean = aliases[clean];
    return clean;
}

/**
 * Evaluates Rivalry & Trophy information for a game.
 * Rule: If rivalry name exists -> use rivalry name.
 * Else if trophy exists -> "Battle for the {Trophy Name}".
 * Else if known rivalry -> "RIVALRY".
 */
function getGameRivalryInfo(game) {
    if (!game) return { isRivalry: false };
    const teamA = game.away || '';
    const teamB = game.home || '';
    const normA = normalizeRivalryTeam(teamA);
    const normB = normalizeRivalryTeam(teamB);
    const pairKey = [normA, normB].sort().join(" vs ");

    const match = cfbRivalryDatabase[pairKey] || null;
    const headline = String(game.headline || '').trim();

    if (match) {
        if (match.rivalryName) {
            return {
                isRivalry: true,
                hasSpecificName: true,
                label: match.rivalryName.toUpperCase(),
                icon: "swords",
                tooltip: `${match.rivalryName}: ${game.away} vs ${game.home}`
            };
        }
        if (match.trophyName) {
            const cleanTrophy = match.trophyName.replace(/^battle for the\s+/i, '');
            const trophyLabel = `Battle for the ${cleanTrophy}`;
            return {
                isRivalry: true,
                hasSpecificName: false,
                label: trophyLabel.toUpperCase(),
                icon: "trophy",
                tooltip: `${trophyLabel}: ${game.away} vs ${game.home}`
            };
        }
        return {
            isRivalry: true,
            hasSpecificName: false,
            label: "RIVALRY",
            icon: "swords",
            tooltip: `Rivalry Matchup: ${game.away} vs ${game.home}`
        };
    }

    // Dynamic ESPN notes / headline fallback
    if (headline) {
        if (/battle for the/i.test(headline)) {
            return {
                isRivalry: true,
                hasSpecificName: false,
                label: headline.toUpperCase(),
                icon: "trophy",
                tooltip: `${headline}: ${game.away} vs ${game.home}`
            };
        }
        if (/trophy|cup|bucket|axe|jug|boot|cannon|bell/i.test(headline)) {
            const cleanTrophy = headline.replace(/^the\s+/i, '').replace(/\s+game$/i, '');
            const trophyLabel = `Battle for the ${cleanTrophy}`;
            return {
                isRivalry: true,
                hasSpecificName: false,
                label: trophyLabel.toUpperCase(),
                icon: "trophy",
                tooltip: `${trophyLabel}: ${game.away} vs ${game.home}`
            };
        }
        if (/bowl|rivalry|clash|showdown|brawl|college football playoff/i.test(headline) && !/super bowl/i.test(headline)) {
            return {
                isRivalry: true,
                hasSpecificName: true,
                label: headline.toUpperCase(),
                icon: "swords",
                tooltip: `${headline}: ${game.away} vs ${game.home}`
            };
        }
    }

    return { isRivalry: false };
}

/**
 * Evaluates Ranked Matchup & Tier 2: Top 10 Matchup.
 * Both teams ranked in AP Top 25 -> "RANKED MATCHUP"
 * Both teams in Top 10 -> "TOP 10 MATCHUP"
 */
function getGameRankedInfo(game) {
    if (!game || currentSport !== 'CFB') return { isRankedMatchup: false };
    const homeRank = (typeof getGameTeamRank === 'function') ? getGameTeamRank(game, game.home) : null;
    const awayRank = (typeof getGameTeamRank === 'function') ? getGameTeamRank(game, game.away) : null;

    if (homeRank !== null && homeRank >= 1 && homeRank <= 25 &&
        awayRank !== null && awayRank >= 1 && awayRank <= 25) {
        const isTop10 = (homeRank <= 10 && awayRank <= 10);
        return {
            isRankedMatchup: true,
            isTop10: isTop10,
            label: isTop10 ? "TOP 10 MATCHUP" : "RANKED MATCHUP",
            icon: isTop10 ? "crown" : "shield",
            homeRank: homeRank,
            awayRank: awayRank,
            tooltip: isTop10 
                ? `Top 10 Showdown: #${awayRank} ${game.away} at #${homeRank} ${game.home}`
                : `Ranked Matchup: #${awayRank} ${game.away} at #${homeRank} ${game.home}`
        };
    }

    return { isRankedMatchup: false };
}

/**
 * Evaluates Toss-Up (Spread of less than 7 points).
 */
function getGameTossUpInfo(game) {
    if (!game) return { isTossUp: false };
    let spreadVal = null;
    if (game.spread !== null && game.spread !== undefined && game.spread !== '') {
        const parsed = typeof game.spread === 'number' ? game.spread : parseFloat(String(game.spread).replace(/[^0-9.-]/g, ''));
        if (Number.isFinite(parsed)) spreadVal = Math.abs(parsed);
    } else if (game.spreadHome !== null && game.spreadHome !== undefined) {
        const parsed = Number.parseFloat(game.spreadHome);
        if (Number.isFinite(parsed)) spreadVal = Math.abs(parsed);
    }

    if (spreadVal !== null && spreadVal < 7) {
        return {
            isTossUp: true,
            label: "TOSS-UP",
            icon: "scale",
            spreadVal: spreadVal,
            tooltip: `Toss-Up: Spread of less than a touchdown (${spreadVal === 0 ? 'PK' : `±${spreadVal}`})`
        };
    }

    return { isTossUp: false };
}

/**
 * Evaluates Unbeatens Clash:
 * Both teams have 0 losses and week is greater than week 3.
 */
function getGameUnbeatenInfo(game, weekNum) {
    if (!game) return { isUnbeatenClash: false };
    const effectiveWeek = Number(weekNum) || 
        (typeof actualCurrentWeek !== 'undefined' ? actualCurrentWeek : 1) || 
        parseInt(document.getElementById('week-select')?.value) || 1;

    // Must be greater than week 3
    if (effectiveWeek <= 3) return { isUnbeatenClash: false };

    const homeRecStr = (typeof getTeamCurrentRecord === 'function') ? getTeamCurrentRecord(game.home, currentSport) : '';
    const awayRecStr = (typeof getTeamCurrentRecord === 'function') ? getTeamCurrentRecord(game.away, currentSport) : '';
    if (!homeRecStr || !awayRecStr) return { isUnbeatenClash: false };

    const parseRec = (str) => {
        if (!str || typeof str !== 'string') return null;
        const parts = str.split('-').map(x => parseInt(x.trim(), 10));
        if (isNaN(parts[0]) || isNaN(parts[1])) return null;
        return { wins: parts[0], losses: parts[1] };
    };

    const homeRec = parseRec(homeRecStr);
    const awayRec = parseRec(awayRecStr);
    if (!homeRec || !awayRec) return { isUnbeatenClash: false };

    if (homeRec.losses === 0 && awayRec.losses === 0 && homeRec.wins >= 3 && awayRec.wins >= 3) {
        return {
            isUnbeatenClash: true,
            label: "UNBEATENS CLASH",
            icon: "sparkles",
            homeRec: homeRecStr,
            awayRec: awayRecStr,
            tooltip: `Battle of Unbeatens: ${game.away} (${awayRecStr}) at ${game.home} (${homeRecStr})`
        };
    }

    return { isUnbeatenClash: false };
}

/**
 * Evaluates Shootout Watch:
 * High scoring total (CFB Over/Under >= 63.5, NFL Over/Under >= 49.5).
 */
function getGameShootoutInfo(game) {
    if (!game) return { isShootout: false };
    let ou = null;
    if (game.overUnder !== null && game.overUnder !== undefined && game.overUnder !== '') {
        const parsed = typeof game.overUnder === 'number' ? game.overUnder : parseFloat(String(game.overUnder).replace(/[^0-9.-]/g, ''));
        if (Number.isFinite(parsed)) ou = parsed;
    }
    if (ou === null) return { isShootout: false };

    const threshold = (currentSport === 'CFB') ? 63.5 : 49.5;
    if (ou >= threshold) {
        return {
            isShootout: true,
            label: "SHOOTOUT WATCH",
            icon: "flame",
            overUnder: ou,
            tooltip: `Shootout Watch: High projected scoring total (Over/Under ${ou})`
        };
    }
    return { isShootout: false };
}

/**
 * Evaluates Rock Fight Watch:
 * Defensive slugfest with low scoring total (CFB Over/Under <= 41.5, NFL Over/Under <= 38.0).
 */
function getGameRockFightInfo(game) {
    if (!game) return { isRockFight: false };
    let ou = null;
    if (game.overUnder !== null && game.overUnder !== undefined && game.overUnder !== '') {
        const parsed = typeof game.overUnder === 'number' ? game.overUnder : parseFloat(String(game.overUnder).replace(/[^0-9.-]/g, ''));
        if (Number.isFinite(parsed)) ou = parsed;
    }
    if (ou === null) return { isRockFight: false };

    const threshold = (currentSport === 'CFB') ? 41.5 : 38.0;
    if (ou <= threshold) {
        return {
            isRockFight: true,
            label: "ROCK FIGHT WATCH",
            icon: "shield-alert",
            overUnder: ou,
            tooltip: `Rock Fight Watch: Low scoring defensive slugfest projected (Over/Under ${ou})`
        };
    }
    return { isRockFight: false };
}

/**
 * Computes a prestige/hype score for a game to determine the Game of the Week.
 */
function calculateGotwScore(game, weekNum) {
    if (!game) return -1;
    let score = 0;
    
    // Ranked matchup boost
    const homeRank = (typeof getGameTeamRank === 'function') ? getGameTeamRank(game, game.home) : null;
    const awayRank = (typeof getGameTeamRank === 'function') ? getGameTeamRank(game, game.away) : null;
    const hasHomeRank = homeRank !== null && homeRank >= 1 && homeRank <= 25;
    const hasAwayRank = awayRank !== null && awayRank >= 1 && awayRank <= 25;

    if (hasHomeRank && hasAwayRank) {
        score += 1000 + (60 - (homeRank + awayRank)) * 12;
        if (homeRank <= 10 && awayRank <= 10) score += 500;
        if (homeRank <= 5 && awayRank <= 5) score += 400;
    } else if (hasHomeRank || hasAwayRank) {
        const rank = hasHomeRank ? homeRank : awayRank;
        score += 350 + (30 - rank) * 10;
    }

    // Rivalry game boost
    const rivalry = getGameRivalryInfo(game);
    if (rivalry && rivalry.isRivalry) {
        score += 300;
        if (rivalry.hasSpecificName) score += 150;
    }

    // Unbeatens clash boost
    const unbeaten = getGameUnbeatenInfo(game, weekNum);
    if (unbeaten && unbeaten.isUnbeatenClash) {
        score += 250;
    }

    // Spread close competitiveness
    if (game.spread !== null && game.spread !== undefined && game.spread !== '') {
        const spreadVal = Math.abs(parseFloat(String(game.spread).replace(/[^0-9.-]/g, '')));
        if (Number.isFinite(spreadVal)) {
            if (spreadVal <= 3.5) score += 150;
            else if (spreadVal <= 7.0) score += 100;
            else if (spreadVal <= 10.0) score += 50;
            else if (spreadVal > 28.0) score -= 120;
        }
    }

    // NFL win percentage / combined records
    if (currentSport === 'NFL') {
        const homeRecStr = (typeof getTeamCurrentRecord === 'function') ? getTeamCurrentRecord(game.home, 'NFL') : '';
        const awayRecStr = (typeof getTeamCurrentRecord === 'function') ? getTeamCurrentRecord(game.away, 'NFL') : '';
        const parseRec = (str) => {
            const parts = (str || '').split('-').map(Number);
            return (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) ? { w: parts[0], l: parts[1] } : null;
        };
        const h = parseRec(homeRecStr);
        const a = parseRec(awayRecStr);
        if (h && a) {
            const hTot = h.w + h.l;
            const aTot = a.w + a.l;
            const hPct = hTot > 0 ? h.w / hTot : 0.5;
            const aPct = aTot > 0 ? a.w / aTot : 0.5;
            score += (hPct + aPct) * 400;
        }
    }

    // Primetime game bonus
    if (game.dateObj instanceof Date && !isNaN(game.dateObj)) {
        const hours = game.dateObj.getHours();
        if (hours >= 19 || hours === 0) score += 40;
        else if (hours >= 15 && hours <= 17) score += 20;
    }

    return score;
}

/**
 * Finds the top marquee game of the week.
 */
function findGameOfTheWeek(games, weekNum) {
    if (!Array.isArray(games) || games.length === 0) return null;
    let topGame = null;
    let maxScore = -Infinity;
    games.forEach(game => {
        const score = calculateGotwScore(game, weekNum);
        if (score > maxScore) {
            maxScore = score;
            topGame = game;
        }
    });
    return topGame;
}

/**
 * Renders all applicable special game badges for a game:
 * 1. GAME OF THE WEEK
 * 2. RIVALRY / TROPHY
 * 3. RANKED MATCHUP / TOP 10 MATCHUP
 * 4. UNBEATENS CLASH
 * 5. TOSS-UP
 * 6. SHOOTOUT WATCH
 * 7. ROCK FIGHT WATCH
 */
function renderSpecialGameBadges(game, options = {}) {
    if (!game) return '';
    const { size = 'xs', weekNum = 0, isGotw = false, maxBadges = 5 } = options;
    const pad = size === 'xs' ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]';

    const badges = [];

    // 1. GAME OF THE WEEK
    if (isGotw || game.isGameOfTheWeek) {
        badges.push(`
            <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0 ring-1" 
                style="background-color: #fef3c7 !important; color: #78350f !important; border: 1px solid #fcd34d !important; --tw-ring-color: #fbbf24 !important; color-scheme: light !important;"
                title="Headline Game of the Week">
                <i data-lucide="star" class="w-3 h-3" style="color: #d97706 !important; fill: #f59e0b !important;"></i>
                <span>GAME OF THE WEEK</span>
            </span>
        `);
    }

    // 2. RIVALRY / TROPHY / POSTSEASON TAG
    const rivalry = getGameRivalryInfo(game);
    if (rivalry.isRivalry) {
        badges.push(`
            <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0" 
                style="background-color: #fff1f2 !important; color: #be123c !important; border: 1px solid #fca5a5 !important; color-scheme: light !important;"
                title="${highlightEscape(rivalry.tooltip)}">
                <i data-lucide="${rivalry.icon}" class="w-3 h-3" style="color: #e11d48 !important;"></i>
                <span>${highlightEscape(rivalry.label)}</span>
            </span>
        `);
    } else if (game.isPostseason || /\((Bowl|CFP)\)$/i.test(game.gameKey || '')) {
        const isCfpTag = game.postseasonType === 'CFP' || /\(CFP\)$/i.test(game.gameKey || '');
        badges.push(`
            <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0" 
                style="background-color: #fef3c7 !important; color: #92400e !important; border: 1px solid #fcd34d !important; color-scheme: light !important;"
                title="${isCfpTag ? 'College Football Playoff Postseason Matchup' : 'Postseason Bowl Matchup'}">
                <i data-lucide="trophy" class="w-3 h-3" style="color: #d97706 !important;"></i>
                <span>${isCfpTag ? 'CFP PLAYOFF' : 'BOWL GAME'}</span>
            </span>
        `);
    }

    // 3. RANKED MATCHUP (Tier 2: TOP 10 MATCHUP)
    const ranked = getGameRankedInfo(game);
    if (ranked.isRankedMatchup) {
        if (ranked.isTop10) {
            badges.push(`
                <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0" 
                    style="background-color: #fffbeb !important; color: #92400e !important; border: 1px solid #fcd34d !important; color-scheme: light !important;"
                    title="${highlightEscape(ranked.tooltip)}">
                    <i data-lucide="crown" class="w-3 h-3" style="color: #d97706 !important;"></i>
                    <span>TOP 10 MATCHUP</span>
                </span>
            `);
        } else {
            badges.push(`
                <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0" 
                    style="background-color: #faf5ff !important; color: #6b21a8 !important; border: 1px solid #d8b4fe !important; color-scheme: light !important;"
                    title="${highlightEscape(ranked.tooltip)}">
                    <i data-lucide="shield" class="w-3 h-3" style="color: #7c3aed !important;"></i>
                    <span>RANKED MATCHUP</span>
                </span>
            `);
        }
    }

    // 4. UNBEATENS CLASH
    const unbeaten = getGameUnbeatenInfo(game, weekNum);
    if (unbeaten.isUnbeatenClash) {
        badges.push(`
            <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0" 
                style="background-color: #ecfdf5 !important; color: #047857 !important; border: 1px solid #6ee7b7 !important; color-scheme: light !important;"
                title="${highlightEscape(unbeaten.tooltip)}">
                <i data-lucide="sparkles" class="w-3 h-3" style="color: #059669 !important;"></i>
                <span>UNBEATENS CLASH</span>
            </span>
        `);
    }

    // 5. TOSS-UP
    const tossUp = getGameTossUpInfo(game);
    if (tossUp.isTossUp) {
        badges.push(`
            <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0" 
                style="background-color: #ecfeff !important; color: #155e75 !important; border: 1px solid #67e8f9 !important; color-scheme: light !important;"
                title="${highlightEscape(tossUp.tooltip)}">
                <i data-lucide="scale" class="w-3 h-3" style="color: #0891b2 !important;"></i>
                <span>TOSS-UP</span>
            </span>
        `);
    }

    // 6. SHOOTOUT WATCH
    const shootout = getGameShootoutInfo(game);
    if (shootout.isShootout) {
        badges.push(`
            <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0" 
                style="background-color: #fff7ed !important; color: #c2410c !important; border: 1px solid #fdba74 !important; color-scheme: light !important;"
                title="${highlightEscape(shootout.tooltip)}">
                <i data-lucide="flame" class="w-3 h-3" style="color: #ea580c !important;"></i>
                <span>SHOOTOUT WATCH</span>
            </span>
        `);
    }

    // 7. ROCK FIGHT WATCH
    const rockFight = getGameRockFightInfo(game);
    if (rockFight.isRockFight) {
        badges.push(`
            <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0" 
                style="background-color: #f1f5f9 !important; color: #334155 !important; border: 1px solid #cbd5e1 !important; color-scheme: light !important;"
                title="${highlightEscape(rockFight.tooltip)}">
                <i data-lucide="shield-alert" class="w-3 h-3" style="color: #475569 !important;"></i>
                <span>ROCK FIGHT WATCH</span>
            </span>
        `);
    }

    // 8. SICKOS CHAOS WATCH
    if (typeof getSickosScoreForGame === 'function' && currentSport === 'CFB') {
        const sickos = getSickosScoreForGame(game);
        if (sickos && Number(sickos.chaos_score) >= 72) {
            badges.push(`
                <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0"
                    style="background-color: #fef2f2 !important; color: #b91c1c !important; border: 1px solid #fecaca !important; color-scheme: light !important;"
                    title="Sickos Chaos Score: ${sickos.chaos_score}/100">
                    <i data-lucide="alert-triangle" class="w-3 h-3" style="color: #dc2626 !important;"></i>
                    <span>SICKOS ${sickos.chaos_score}</span>
                </span>
            `);
        }
    }

    // 9. LINEAR TITLE BELT / WOODEN SPOON ON THE LINE
    if (typeof getActiveBeltHoldersForGame === 'function' && currentSport === 'CFB') {
        getActiveBeltHoldersForGame(game).forEach(belt => {
            const label = belt.isSpoon ? 'WOODEN SPOON' : (belt.id === 'linear_1869' ? '1869 TITLE BELT' : 'TURNOVER BELT');
            badges.push(`
                <span class="special-game-badge inline-flex items-center gap-1 ${pad} rounded font-black uppercase tracking-wider shadow-xs shrink-0"
                    style="background-color: #faf5ff !important; color: #6b21a8 !important; border: 1px solid #d8b4fe !important; color-scheme: light !important;"
                    title="${highlightEscape(belt.holder)} defends ${highlightEscape(belt.name)}">
                    <i data-lucide="award" class="w-3 h-3" style="color: #7c3aed !important;"></i>
                    <span>${label}</span>
                </span>
            `);
        });
    }

    if (!badges.length) return '';
    return badges.slice(0, maxBadges).join('');
}

// ==========================================
// REAL SPORTS STYLE REUSABLE UI COMPONENTS
// ==========================================

function renderRealDateStrip(selectedDate, onChangeFnName = 'changeHomeDate', options = {}) {
    const tz = (typeof getActiveWatchGuideTimeZone === 'function')
        ? getActiveWatchGuideTimeZone()
        : ((typeof Intl !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'America/New_York');
    const todayStr = (typeof formatDateInTimeZone === 'function')
        ? formatDateInTimeZone(new Date(), tz)
        : new Date().toISOString().slice(0, 10);
    const active = selectedDate || todayStr;

    const shift = (base, delta) => {
        if (typeof shiftDateString === 'function') return shiftDateString(base, delta);
        const [y, m, d] = base.split('-').map(Number);
        const dt = new Date(Date.UTC(y, m - 1, d + delta, 12, 0, 0));
        return dt.toISOString().slice(0, 10);
    };

    const days = [-1, 0, 1].map(delta => {
        const ds = shift(todayStr, delta);
        const [y, m, d] = ds.split('-').map(Number);
        const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
        const label = delta === -1 ? 'Yesterday' : delta === 0 ? 'Today' : 'Tomorrow';
        const sub = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
        return { ds, label, sub };
    });

    const showRefresh = options.showRefresh !== false;
    const isLoading = Boolean(options.loading);
    const refreshFn = options.refreshFnName || `${onChangeFnName}('refresh')`;

    return `
        <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <button type="button" onclick="${onChangeFnName}(-1)" aria-label="Previous day"
                    class="min-h-[40px] min-w-[36px] px-2 rounded-full rs-chip flex items-center justify-center cursor-pointer shrink-0">
                    <i data-lucide="chevron-left" class="w-4 h-4"></i>
                </button>
                ${days.map(item => `
                    <button type="button" onclick="${onChangeFnName}('${item.ds}')"
                        class="min-h-[40px] px-3 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 ${active === item.ds ? 'rs-chip-active' : 'rs-chip'}">
                        <span>${item.label}</span>
                        <span class="text-[10px] ${active === item.ds ? 'text-slate-600' : 'text-slate-500'} font-semibold">${item.sub}</span>
                    </button>
                `).join('')}
                <button type="button" onclick="${onChangeFnName}(1)" aria-label="Next day"
                    class="min-h-[40px] min-w-[36px] px-2 rounded-full rs-chip flex items-center justify-center cursor-pointer shrink-0">
                    <i data-lucide="chevron-right" class="w-4 h-4"></i>
                </button>
                <input type="date" value="${highlightEscape(active)}" aria-label="Pick date"
                    onchange="${onChangeFnName}(this.value)"
                    class="min-h-[40px] px-2.5 rounded-full bg-[#141418] border border-white/[0.08] text-slate-200 text-xs font-bold focus:outline-none focus:border-purple-500 cursor-pointer shrink-0"
                    style="color-scheme: dark;">
            </div>
            ${showRefresh ? `
                <button type="button" onclick="${refreshFn}"
                    class="min-h-[40px] px-3 rounded-full rs-chip text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0">
                    <i data-lucide="refresh-cw" class="w-3.5 h-3.5 ${isLoading ? 'animate-spin text-purple-400' : ''}"></i>
                    <span>Refresh</span>
                </button>
            ` : ''}
        </div>
    `;
}

function renderRealScoreCard(event, opts = {}) {
    if (!event) return '';
    const leagueCfg = (typeof getLeagueConfig === 'function') ? getLeagueConfig(event.league) : { id: event.league, shortName: event.league, sportType: 'football', badgeClass: 'bg-slate-800 text-slate-300 border-slate-700', accentColor: '#7C3AED' };
    const tz = (typeof getActiveWatchGuideTimeZone === 'function') ? getActiveWatchGuideTimeZone() : 'America/New_York';
    const isLive = event.statusState === 'in';
    const isFinal = event.statusState === 'post' || event.isCompleted;
    const isFav = Boolean(opts.isFavorite);
    const favTeams = opts.favTeams || [];

    const awayScore = event.away?.score !== undefined && event.away?.score !== '' && event.away?.score !== null ? Number(event.away.score) : (event.awayScore !== undefined ? Number(event.awayScore) : null);
    const homeScore = event.home?.score !== undefined && event.home?.score !== '' && event.home?.score !== null ? Number(event.home.score) : (event.homeScore !== undefined ? Number(event.homeScore) : null);
    const hasScores = (isLive || isFinal) && Number.isFinite(awayScore) && Number.isFinite(homeScore);

    const awayWon = isFinal && (event.away?.winner || (hasScores && awayScore > homeScore));
    const homeWon = isFinal && (event.home?.winner || (hasScores && homeScore > awayScore));

    const startTimeText = event.startMs
        ? ((typeof formatTimeShortInZone === 'function') ? formatTimeShortInZone(event.startMs, tz) : new Date(event.startMs).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))
        : '';

    const statusLabel = isLive
        ? ((typeof formatPeriodLabel === 'function')
            ? formatPeriodLabel(leagueCfg.sportType, event.period, event.clock, event.statusDetail, 'in')
            : (event.statusDetail || 'LIVE'))
        : isFinal
            ? ((typeof formatPeriodLabel === 'function')
                ? formatPeriodLabel(leagueCfg.sportType, event.period, event.clock, event.statusDetail, 'post')
                : 'FINAL')
            : (startTimeText || event.statusDetail || 'TBD');

    const channels = Array.isArray(event.channels) ? event.channels : [];
    const primaryChannel = channels[0] || '';

    const awayName = event.away?.shortName || event.away?.name || 'Away';
    const homeName = event.home?.shortName || event.home?.name || 'Home';
    const awayRank = event.away?.rank ? `<span class="text-[10px] font-black text-amber-400 mr-1">${event.away.rank}</span>` : '';
    const homeRank = event.home?.rank ? `<span class="text-[10px] font-black text-amber-400 mr-1">${event.home.rank}</span>` : '';
    const awayRec = event.away?.record ? `<span class="text-[10px] text-slate-500 font-semibold ml-1 truncate">${highlightEscape(event.away.record)}</span>` : '';
    const homeRec = event.home?.record ? `<span class="text-[10px] text-slate-500 font-semibold ml-1 truncate">${highlightEscape(event.home.record)}</span>` : '';

    const awayIsFav = favTeams.some(t => t === event.away?.name || t === event.away?.shortName);
    const homeIsFav = favTeams.some(t => t === event.home?.name || t === event.home?.shortName);

    const awayLogo = event.away?.logo
        ? `<img src="${highlightEscape(event.away.logo)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`
        : `<span class="w-5 h-5 rounded-full bg-slate-800 text-[9px] font-black text-slate-300 flex items-center justify-center">${highlightEscape(String(event.away?.abbr || awayName).slice(0, 3))}</span>`;
    const homeLogo = event.home?.logo
        ? `<img src="${highlightEscape(event.home.logo)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`
        : `<span class="w-5 h-5 rounded-full bg-slate-800 text-[9px] font-black text-slate-300 flex items-center justify-center">${highlightEscape(String(event.home?.abbr || homeName).slice(0, 3))}</span>`;

    const cardClasses = [
        'rs-card p-3 cursor-pointer flex flex-col justify-between gap-2 text-left w-full',
        isLive ? 'rs-card-live' : '',
        isFav ? 'rs-card-fav' : '',
    ].filter(Boolean).join(' ');

    const oddsBits = [];
    if (event.oddsDetails) oddsBits.push(highlightEscape(event.oddsDetails));
    else if (event.spread !== null && event.spread !== undefined && Number.isFinite(Number(event.spread))) {
        const sp = Number(event.spread);
        oddsBits.push(`${event.home?.abbr || 'HM'} ${sp > 0 ? '+' : ''}${sp}`);
    }
    if (event.overUnder !== null && event.overUnder !== undefined && Number.isFinite(Number(event.overUnder))) {
        oddsBits.push(`O/U ${Number(event.overUnder)}`);
    }

    const safeLeague = highlightEscape(event.league || 'CFB');
    const safeEventId = highlightEscape(event.eventId || event.gameId || '');
    const safeJsTitle = String(`${awayName} vs ${homeName}`).replace(/\\/g, '\\\\').replace(/'/g, '').replace(/"/g, '').replace(/\r?\n/g, ' ');
    const clickExpr = opts.onClick || `openMultiSportGameModal('${safeLeague}', '${safeEventId}', '${highlightEscape(safeJsTitle)}')`;

    const showLeaguePill = opts.showLeaguePill !== false;
    const footerPickHtml = opts.pickBadgeHtml || '';

    return `
        <button type="button" onclick="${clickExpr}" class="${cardClasses}">
            <!-- Top status bar -->
            <div class="flex items-center justify-between gap-2 text-[10px] leading-none">
                <div class="flex items-center gap-1.5 min-w-0">
                    ${isLive ? '<span class="rs-live-dot"></span>' : ''}
                    <span class="font-black uppercase tracking-wider truncate ${isLive ? 'text-emerald-400' : isFinal ? 'text-slate-400' : 'text-slate-300'}">${highlightEscape(statusLabel)}</span>
                    ${showLeaguePill ? `<span class="px-1.5 py-0.5 rounded font-black text-[9px] uppercase tracking-wider border ${leagueCfg.badgeClass || 'bg-slate-800 text-slate-300 border-slate-700'} shrink-0">${highlightEscape(leagueCfg.shortName || event.league)}</span>` : ''}
                    ${isFav ? '<i data-lucide="star" class="w-3 h-3 text-amber-400 fill-amber-400 shrink-0"></i>' : ''}
                </div>
                ${primaryChannel ? `<span class="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] text-[9px] font-bold text-slate-200 truncate max-w-[92px] shrink-0">${highlightEscape(primaryChannel)}</span>` : ''}
            </div>

            <!-- Two-row Team Score Layout -->
            <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="rs-logo-box">${awayLogo}</span>
                        <div class="flex items-baseline min-w-0 truncate">
                            ${awayRank}
                            <span class="text-sm font-extrabold truncate ${homeWon ? 'text-slate-500' : awayIsFav ? 'text-amber-200' : 'text-white'}">${highlightEscape(awayName)}</span>
                            ${awayRec}
                        </div>
                    </div>
                    <span class="rs-score-num text-base font-black shrink-0 ${hasScores ? (homeWon ? 'text-slate-500' : 'text-white') : 'text-slate-600'}">${hasScores ? awayScore : ''}</span>
                </div>
                <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="rs-logo-box">${homeLogo}</span>
                        <div class="flex items-baseline min-w-0 truncate">
                            ${homeRank}
                            <span class="text-sm font-extrabold truncate ${awayWon ? 'text-slate-500' : homeIsFav ? 'text-amber-200' : 'text-white'}">${highlightEscape(homeName)}</span>
                            ${homeRec}
                        </div>
                    </div>
                    <span class="rs-score-num text-base font-black shrink-0 ${hasScores ? (awayWon ? 'text-slate-500' : 'text-white') : 'text-slate-600'}">${hasScores ? homeScore : ''}</span>
                </div>
            </div>

            <!-- Micro Footer -->
            ${(oddsBits.length || footerPickHtml || event.isPlayoff) ? `
                <div class="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.06] text-[10px]">
                    <div class="flex items-center gap-1.5 min-w-0 truncate text-slate-400 font-semibold font-mono">
                        ${event.isPlayoff ? '<span class="px-1 py-0.2 rounded bg-purple-500/20 text-purple-300 font-sans font-black uppercase text-[9px] shrink-0">PLAYOFF</span>' : ''}
                        <span class="truncate">${oddsBits.join(' • ')}</span>
                    </div>
                    ${footerPickHtml}
                </div>
            ` : ''}
        </button>
    `;
}

function renderRealEmptyState(title, subtitle, icon = 'tv', ctaHtml = '') {
    return `
        <div class="bg-[#121215] border border-white/[0.08] rounded-2xl p-6 sm:p-8 text-center flex flex-col items-center justify-center gap-2">
            <div class="w-11 h-11 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-slate-400 mb-1">
                <i data-lucide="${highlightEscape(icon)}" class="w-5 h-5"></i>
            </div>
            <h3 class="text-sm sm:text-base font-black text-white">${highlightEscape(title)}</h3>
            <p class="text-xs text-slate-400 max-w-md">${highlightEscape(subtitle)}</p>
            ${ctaHtml ? `<div class="mt-2">${ctaHtml}</div>` : ''}
        </div>
    `;
}



