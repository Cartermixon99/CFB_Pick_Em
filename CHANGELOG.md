# Changelog & Release Summary

All notable changes and new additions to **Carter's Pick 'Em & Multi-Sport Hub** are documented here.

---

## [2026-12-30] Multi-League Futures, 262-Venue Stadium Expansion, P4/Top-25 Filtering & Home Live Refresh

This update expands the **Home**, **Leagues Hub**, **Watch Guide**, and **Stadiums** experiences with multi-league futures markets, NFL & NBA venue tracking, Power 4 / Top 25 college slate filtering, and smarter live score polling.

### ✨ New Features & Enhancements
- **Multi-League Futures Picks Engine ([`js/futures.js`](js/futures.js), [`index.html`](index.html)):**
  - Added `FUTURES_MARKETS_BY_LEAGUE` for **CBB**, **College Baseball (CBASE)**, **NBA**, and **NHL**.
  - Supports **Championships & Awards** (team picker with search + player text inputs), **Conference / Division Champions**, **Win Totals Over/Under**, **Community Consensus** breakdowns, unit sizing, and **Shareable Futures Slips** (`shareDynamicFutures()`).
- **262-Venue Multi-Sport Stadium Tracker ([`data/venues.json`](data/venues.json), [`js/stadiums.js`](js/stadiums.js)):**
  - Expanded `data/venues.json` from 200 to **262 venues** by adding **32 NFL** stadiums and **30 NBA** arenas (now covering **138 CFB**, **32 NFL**, **30 NBA**, **32 NHL**, and **30 MLB** venues).
  - Updated sport filter pills (`ALL`, `CFB`, `NFL`, `NBA`, `NHL`, `MLB`), stats banner counts, and ESPN historical ticket-stub lookup support for NFL and NBA.
- **College Basketball & Baseball Pick-Board Filtering ([`js/league_hub.js`](js/league_hub.js)):**
  - Added `P4_CANONICAL_SET`, `CBB_2026_RANKED_EXTRA`, `CBASE_2026_FINAL_TOP25_EXTRA`, `isDynamicGameEligibleForPicks()`, and `getDynamicPickableGames()` so **CBB** and **CBASE** pick boards focus on Power 4 and Top 25 matchups.
- **Custom Inline SVG League Icons ([`js/leagues.js`](js/leagues.js), [`js/league_hub.js`](js/league_hub.js)):**
  - Added `renderLeagueIcon()` with crisp custom SVG icons for **CFB**, **CBB**, **CBASE**, and **NHL**.
- **Home Live Polling & Top 5 Games Spotlight ([`js/home.js`](js/home.js)):**
  - Added `isHomeActivelyVisible()`, `hasHomeLiveOrStartingGames()`, `refreshHomeLiveIfStale()`, and a `visibilitychange` listener for non-flickering live score refreshes.
  - Upgraded the Watch Guide spotlight (`renderWatchGuideSpotlightHtml()`) to rank the **Top 5 Games of the Day** using favorite teams, live/upcoming status, ranked-vs-ranked matchups, and playoff priority.

---

## [2026-12-30] Home Dashboard, Leagues Hub & Watch Guide (`153bf73`)

- Added **Home** (`js/home.js`), **TV Watch Guide** (`js/watch_guide.js`, `data/watch_guide_teams.json`), and **Leagues Hub** (`js/leagues.js`, `js/league_api.js`, `js/league_hub.js`) with UI styling and Firebase Realtime Database rules updates.

---

## [2026-12-30] Blueprint Analytics, Playoff Simulator & Live Chaos Expansion (`d2979f3`)

This release adds **8 new frontend modules**, **3 new top-level navigation sections** (**CFB Lab**, **Chaos & Beats**, **Stadiums**), a **Live 12-Team CFP Playoff Bracket** with Monte Carlo & Blind Resume simulators, **Guest Mode**, **Python CFBD/ESPN data pipelines**, **GitHub Actions automation**, and **Firebase Hosting/RTDB upgrades**.

### ✨ New Page Tabs & Features

#### 1. Guest Mode & Deep-Link Tab Routing ([`js/app.js`](js/app.js), [`index.html`](index.html))
- **Browse as Guest:** Added *"Explore CFB Lab & Sickos without signing in"* on the login modal (`browseAsGuest()`) plus a clickable **Sign In** chip in the sticky header (`openLoginModal()`).
- **URL Deep-Linking:** Supports direct URL parameters (`?tab=lab&sub=trophies`, `?tab=chaos&sub=sickos`, `?tab=stadiums`, `?tab=playoffs`, `?tab=preseason&sub=playoffs&mode=whatif|blind`) so tabs and tools can be shared directly.

#### 2. Live 2026 12-Team CFP Bracket & Simulator ([`js/playoffs.js`](js/playoffs.js), [`js/blind_resume.js`](js/blind_resume.js))
- **Interactive 12-Team CFP Bracket (`#section-playoffs`):**
  - Full desktop **Bracket Tree** view with SVG/connector lines and mobile **Round-by-Round** switcher (`First Round`, `Quarterfinals`, `Semifinals`, `National Championship`).
  - Live ESPN score/status syncing, seed and record labels, **Community Consensus** bars (`getCfpBracketConsensus()`), **Auto-Fill Chalk**, **Reset Unlocked**, and **Share Bracket** (`shareCfpBracket()`).
- **10,000-Trial Monte Carlo What-If Odds (`switchPlayoffSubMode('whatif')`):**
  - Powered by [`data/cfp_simulations.json`](data/cfp_simulations.json) and [`scripts/run_cfp_monte_carlo.py`](scripts/run_cfp_monte_carlo.py).
  - Toggle forced outcomes on key remaining games to recalculate live CFP bid, bye, and championship odds.
- **Blind Resume Committee Challenge (`switchPlayoffSubMode('blind')`):**
  - Anonymized team resume cards ranked via drag-and-drop (`SortableJS`) or move buttons, then revealed against actual committee rankings with a **Committee Alignment Score** (`computeCommitteeAlignmentScore()`).

#### 3. CFB Lab (`#section-lab`)
- **Title Belts & Traveling Trophies (`js/trophies.js`, [`data/trophies.json`](data/trophies.json)):**
  - Tracks **9** historical lineages: **1869 Linear Championship Belt** (`linear_1869`), **CFB Wooden Spoon** (`wooden_spoon` reverse linear), **Turnover Chain** (`turnover_chain`), **$5 Bits of Broken Chair**, **Civil ConFLiCT**, **Illibuck**, **Paul Bunyan's Axe**, **Floyd of Rosedale**, and **Old Oaken Bucket**.
  - Filterable transfer timelines, all-time holder leaderboards, upcoming defense countdowns, active-game belt badges, shareable trophy cards (`shareTrophyCard()`), and real-time Firebase sync (`live_feeds/trophies`).
- **Rivalry History & Salt Index Explorer (`js/rivalries.js`, [`data/rivalries/`](data/rivalries/index.json)):**
  - Covers **24** classic college football rivalries plus a custom head-to-head pair builder (`applyCustomRivalryMatchup()`).
  - Computes **Heartbreak / Salt Index** scores, interactive **Game Vault** with Chart.js **Radar**, **Era Dominance**, and **Win Probability** charts, plus a **Series Deficit Catch-Up Simulator** and dedicated `#rivalry-modal`.
- **Custom Advanced Metric Sandbox (`js/sandbox.js`, [`data/sandbox_matrix.json`](data/sandbox_matrix.json)):**
  - Build-your-own FBS power rating across 7 weighted factors (`Offensive EPA/Play`, `Defensive EPA/Play`, `Net Success Rate`, `Explosive Play Margin`, `Havoc Rate Diff`, `Talent Composite`, and `Historical Decay Factor`).
  - Includes quick presets (`Balanced`, `Pure Analytics`, `Recruiting`), conference/search filters, spread-edge finder (`sandboxEdgeThreshold`), and URL-shareable custom formulas (`shareSandboxFormula()`).
- **Transfer Portal Roster Churn (`js/portal.js`, [`data/portal_teams.json`](data/portal_teams.json)):**
  - **D3 Sankey Diagram** (`renderPortalSankey()`) visualizing weighted conference-to-conference talent flow.
  - **Net WAR Leaderboard**, team churn breakdown cards (`renderPortalTeamChurnCard()`), and QB/Starter impact alert feed (`renderPortalAlertFeed()`).

#### 4. Chaos & Beats (`#section-chaos`)
- **Sickos Tracker (`js/sickos.js`, [`data/sickos_slate.json`](data/sickos_slate.json), [`data/sickos_live.json`](data/sickos_live.json)):**
  - Weekly **Sickos Game of the Week** slate scored by tight spreads, low rock-fight totals, service academy triple-option matchups, low-scoring offenses, and turnover-prone QBs.
  - Live Saturday chaos trigger detection (`detectLiveChaosFromCfbGames()` + Firebase `live_feeds/sickos`) and season-long Sickos standings.
- **Bad Beat Hall & Cover Probability (`js/bad_beats.js`, [`data/bad_beats.json`](data/bad_beats.json)):**
  - Interactive Chart.js **Spread Cover Probability vs. Win Probability** curves (`renderCoverProbabilityChart()`), including live/finished game cover-probability integration inside the **Game Summary** modal (`initModalSummaryProbChart()`).
  - Filterable **Situational ATS Trends** (`overall`, `home_dog`, `road_fav`, `after_bye`, `non_conf`).

#### 5. Multi-Sport Stadium Bucket-List Tracker (`js/stadiums.js`, [`data/venues.json`](data/venues.json))
- Interactive **Leaflet** map across **200 venues** (**138 CFB stadiums**, **32 NHL arenas**, **30 MLB ballparks**).
- Toggle **Visited** / **Bucket List** status, calculate **Haversine** travel distance from a customizable home base, save personal venue logistics notes, and attach **ESPN Historical Ticket Stubs** (with score, attendance, weather, and favorite-team W/L tracking) synced to Firebase `bucket_list/$user`.

#### 6. Core Experience & UI Improvements
- **Game of the Week & Special Game Badges (`js/components.js`, `js/weekly.js`, `js/sportsbook.js`):**
  - Automatic Game of the Week selection (`findGameOfTheWeek()`, `calculateGotwScore()`) with amber highlight framing and divider headers.
  - Reusable matchup badges (`renderSpecialGameBadges()`, `renderUpsetAlertBadge()`) for Rivalry games, Ranked vs. Ranked, Toss-Ups, Unbeaten clashes, Shootouts, and Rock Fights.
- **Shareable Slips & Cards (`#share-modal`, `js/utils.js`):**
  - Share buttons on **Weekly Picks**, **Bonus Bets**, **Top 25 Ballots**, **Playoffs Bracket**, **Title Belts**, and **Metric Sandbox**.
- **Bonus Bets Polish (`js/sportsbook.js`, `css/styles.css`):**
  - Sticky bankroll header bar, responsive +/- wager steppers, potential payout pills, and live/settled pick state glow rings (`.pick-glow-purple`, `.pick-glow-green`, `.pick-glow-red`).

---

### ⚙️ Data Pipelines, Automation & Infrastructure

- **Python Data Pipelines (`scripts/`):**
  - [`scripts/cfbd_client.py`](scripts/cfbd_client.py) & [`scripts/config.py`](scripts/config.py): Cached CollegeFootballData (CFBD) REST client, `.env` loader, and canonical team-name normalization.
  - [`scripts/build_title_belts.py`](scripts/build_title_belts.py), [`scripts/build_sickos_slate.py`](scripts/build_sickos_slate.py), [`scripts/poll_sickos_live.py`](scripts/poll_sickos_live.py), [`scripts/update_weekly_feeds.py`](scripts/update_weekly_feeds.py)
  - [`scripts/build_rivalries.py`](scripts/build_rivalries.py), [`scripts/build_metric_sandbox.py`](scripts/build_metric_sandbox.py)
  - [`scripts/build_transfer_portal.py`](scripts/build_transfer_portal.py), [`scripts/run_cfp_monte_carlo.py`](scripts/run_cfp_monte_carlo.py)
  - [`scripts/build_bad_beats.py`](scripts/build_bad_beats.py), [`scripts/build_venues_catalog.py`](scripts/build_venues_catalog.py)
  - [`scripts/firebase_sync.py`](scripts/firebase_sync.py): Firebase Admin SDK publisher for `live_feeds`.
  - Unit tests in [`scripts/tests/`](scripts/tests/) (`test_phase1_pipelines.py` through `test_phase4_pipelines.py`).
- **GitHub Actions Workflows ([`.github/workflows/`](.github/workflows/)):**
  - `weekly-cfb-sync.yml`: Sunday 13:00 UTC job updating `data/trophies.json` and `data/sickos_slate.json` and pushing snapshots.
  - `saturday-sickos-poller.yml`: Every-10-minute Saturday/Sunday-night live chaos poller publishing to `live_feeds/sickos`.
- **Firebase Hosting & RTDB (`firebase.json`, `database.rules.json`):**
  - Added `Cache-Control: max-age=0, no-cache, no-store, must-revalidate` headers for `**/*.@(js|css)` and ignored `scripts/**` and `*.py` from hosting uploads.
  - Added RTDB rules for `live_feeds` (public read, `.write: false`), `bucket_list/$user`, and `blind_resume/$user`.
  - Extended [`pre_deploy_check.sh`](.agents/skills/firebase-deploy/scripts/pre_deploy_check.sh) to recursively validate all JSON files in `data/`.
