# 🏆 Carter's Pick 'Em & Multi-Sport Hub

[![Firebase Hosting](https://img.shields.io/badge/Hosted_With-Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black)](https://cfb-pick--em-d47c6.web.app)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Chart.js](https://img.shields.io/badge/Visualizations-Chart.js-FF6384?style=flat-square&logo=chart.js&logoColor=white)](https://www.chartjs.org/)
[![Python Pipelines](https://img.shields.io/badge/Data_Pipelines-Python_3.12-3776AB?style=flat-square&logo=python&logoColor=white)](scripts/)
[![Live Production App](https://img.shields.io/badge/Live_App-cfb--pick----em--d47c6.web.app-4DFFBC?style=flat-square)](https://cfb-pick--em-d47c6.web.app)

A modern, real-time sports prediction, multi-league pick 'em, Watch Guide, college football analytics lab, and community competition web application covering **College Football (CFB)**, **NFL**, **College Basketball (CBB)**, **College Baseball (CBASE)**, **NBA**, and **NHL**. Powered by modular vanilla JavaScript, ESPN Scoreboard APIs, CFBD Python data pipelines, Tailwind CSS, Chart.js, D3 Sankey, Leaflet, and Google Firebase Realtime Database.

🌐 **Live Application:** [https://cfb-pick--em-d47c6.web.app](https://cfb-pick--em-d47c6.web.app)  
📋 **Latest Release Notes:** [CHANGELOG.md](CHANGELOG.md)

---

## 📑 Table of Contents

- [🆕 What's New](#-whats-new)
- [🌟 Features & Page Tabs](#-features--page-tabs)
  - [🏈 Weekly Pick 'Em & Bonus Bets](#-weekly-pick-em--bonus-bets)
  - [🏅 Live 12-Team CFP Bracket & Playoff Simulators](#-live-12-team-cfp-bracket--playoff-simulators)
  - [🧪 CFB Lab (Title Belts, Rivalry Salt, Metric Sandbox, Transfer Portal)](#-cfb-lab)
  - [🔥 Chaos & Beats (Sickos Tracker & Bad Beat Hall)](#-chaos--beats)
  - [📍 Multi-Sport Stadium Bucket-List Tracker](#-multi-sport-stadium-bucket-list-tracker)
  - [🗳️ Top 25 Ballot, Leaderboards, Highlights & Preseason](#️-top-25-ballot-leaderboards-highlights--preseason)
- [🏗️ Architecture & Modular Codebase](#️-architecture--modular-codebase)
  - [Directory Tree](#directory-tree)
  - [Module Responsibility Matrix](#module-responsibility-matrix)
- [🐍 Data Pipelines & GitHub Actions Automation](#-data-pipelines--github-actions-automation)
- [🎨 UI/UX & Responsive Design System](#-uiux--responsive-design-system)
- [🔒 Security & Authentication](#-security--authentication)
- [🛠️ Getting Started Locally](#️-getting-started-locally)
- [☁️ Pre-Deployment Verification & Publishing](#️-pre-deployment-verification--publishing)
- [🤖 Agentic Skills & Autonomous Tooling](#-agentic-skills--autonomous-tooling)
- [⚖️ Disclaimer](#️-disclaimer)

---

## 🆕 What's New

See [CHANGELOG.md](CHANGELOG.md) for the complete release history. Highlights from the **December 30, 2026** updates:
- **Home Hub & TV Watch Guide (`js/home.js`, `js/watch_guide.js`):** Unified multi-sport Home dashboard with live/upcoming **Top 5 Games of the Day** spotlighting, `visibilitychange`-aware live score polling, favorite-team tracking (`data/watch_guide_teams.json`), and a full TV Watch Guide.
- **Multi-League Hub & Futures Picks Engine (`js/leagues.js`, `js/league_hub.js`, `js/league_api.js`, `js/futures.js`):** Dedicated hubs for **CBB**, **College Baseball (CBASE)**, **NBA**, and **NHL** featuring custom inline SVG league icons, Power 4 & Top 25 pick-board filtering for college slates, and an expanded **Futures Picks Engine** (Championships/Awards, Conference/Division winners, Win Totals O/U, Community Consensus, and shareable slips).
- **262-Venue Multi-Sport Stadium Tracker (`js/stadiums.js`, `data/venues.json`):** Expanded the interactive Leaflet bucket-list map from 200 to **262 venues** by adding **32 NFL** stadiums and **30 NBA** arenas alongside **138 CFB**, **32 NHL**, and **30 MLB** venues, complete with ESPN historical ticket-stub lookup for all 5 sports.
- **CFB Blueprint Expansion (`d2979f3`):** Guest Mode, URL deep-linking, **Live 12-Team CFP Bracket + Monte Carlo & Blind Resume**, **CFB Lab** (Title Belts, Rivalry Salt, Metric Sandbox, Transfer Portal), **Chaos & Beats** (Sickos Tracker & Bad Beat Hall), Python pipelines, and GitHub Actions automation.

---

## 🌟 Features & Page Tabs

### 🏈 Weekly Pick 'Em & Bonus Bets
- **Power 4 CFB & Full NFL Slates:** Dynamic filtering across Power 4 conferences, AP Top 25 ranked matchups, and full NFL schedules.
- **Game of the Week & Special Badges:** Automatic **Game of the Week** spotlighting (`findGameOfTheWeek`) alongside Rivalry, Ranked vs. Ranked, Toss-Up, Unbeaten, Shootout, Rock Fight, and Upset Alert badges (`renderSpecialGameBadges`).
- **Bonus Bets & Live Bankroll Header:** Sticky 4-metric bankroll summary, `+`/`-` unit steppers across moneyline, spread, and over/under markets, potential payout pills, and live/settled pick glow states.
- **Live Boxscores & Matchup Insights (`js/modals.js`):** In-game boxscores, quarter scoring lines, ESPN FPI win probability meters, head-to-head team comparisons (1–5 teams), and live spread cover-probability charts.
- **Shareable Pick Cards & Slips:** Export formatted summaries from Weekly Picks, Bonus Bets, Top 25 Ballots, Playoffs, Title Belts, and the Metric Sandbox via `#share-modal`.

### 🏅 Live 12-Team CFP Bracket & Playoff Simulators
- **Interactive Live CFP Bracket (`#section-playoffs`, `js/playoffs.js`):**
  - Desktop **Bracket Tree** and mobile **Round-by-Round** views covering First Round campus games, Quarterfinals, Semifinals, and the National Championship.
  - Real-time ESPN scores, community pick consensus bars, **Auto-Fill Chalk**, **Reset Unlocked**, and **Share Bracket** actions.
- **Preseason Playoff Predictions, What-If Odds & Blind Resume (`js/blind_resume.js`):**
  - **What-If Odds:** Force outcomes on key games over a **10,000-trial Monte Carlo simulation** (`data/cfp_simulations.json`) to see updated bid, bye, and title probabilities.
  - **Blind Resume:** Drag-and-drop anonymized team resumes (`SortableJS`) and compare your order against official rankings with a Committee Alignment Score.

### 🧪 CFB Lab
- **Title Belts (`js/trophies.js`):** Tracks **9** traveling trophies and linear titles (`linear_1869` 1869 Linear Belt, `wooden_spoon` reverse linear belt, `turnover_chain`, `$5 Bits of Broken Chair`, `Civil ConFLiCT`, `Illibuck`, `Paul Bunyan's Axe`, `Floyd of Rosedale`, and `Old Oaken Bucket`) with filterable timelines, all-time leaderboards, upcoming defense countdowns, and live Firebase updates (`live_feeds/trophies`).
- **Rivalry Salt (`js/rivalries.js`):** Explore **24** classic rivalries (plus any custom team pairing) with **Heartbreak / Salt Index** rankings, a **Game Vault** featuring Chart.js Radar, Era Dominance, and Win Probability curves, and a **Series Deficit Catch-Up Simulator** (`#rivalry-modal`).
- **Metric Sandbox (`js/sandbox.js`):** Weight 7 normalized metrics (`Offensive EPA/Play`, `Defensive EPA/Play`, `Net Success Rate`, `Explosive Play Margin`, `Havoc Rate Diff`, `Talent Composite`, and `Historical Decay Factor`) across a 10-year z-score matrix (`data/sandbox_matrix.json`), test presets, inspect spread edges, and share custom weight URLs.
- **Transfer Portal (`js/portal.js`):** Analyze roster churn with a **D3 Sankey** conference-to-conference flow diagram, **Net WAR** leaderboard, per-team inflow/outflow breakdowns, and high-impact transfer alerts (`data/portal_teams.json`).

### 🔥 Chaos & Beats
- **Sickos Tracker (`js/sickos.js`):** Scores weekly matchups on pure chaos criteria (tight spreads, rock-fight totals, service academy triple-option, low-scoring/turnover-prone offenses), monitors live Saturday chaos triggers (`live_feeds/sickos`), and ranks season-long Sickos standings.
- **Bad Beat Hall (`js/bad_beats.js`):** Interactive Chart.js **Cover Probability vs. Win Probability** timeline visualizer (`data/bad_beats.json`) paired with **Situational ATS Trends** (`overall`, `home_dog`, `road_fav`, `after_bye`, `non_conf`).

### 📍 Multi-Sport Stadium Bucket-List Tracker
- **Interactive Venue Map (`#section-stadiums`, `js/stadiums.js`):** Powered by **Leaflet** across **262 venues** (**138 CFB**, **32 NFL**, **30 NBA**, **32 NHL**, **30 MLB**) in `data/venues.json`.
- **Personal Travel & Ticket Stubs:** Mark venues as **Visited** or **Bucket List**, compute **Haversine** travel miles from your home base, save logistics notes, and attach **ESPN Historical Game Ticket Stubs** across all 5 sports synced to Firebase `bucket_list/$user`.

### 🗳️ Top 25 Ballot, Leaderboards, Highlights & Preseason
- **Community Top 25 Ballot (`js/top25.js`):** Drag-and-drop weekly Top 25 voting with Sunday lockout schedules and aggregated community rankings.
- **Global Leaderboards (`js/leaderboard.js`):** Switch between **Full Season**, **Weekly Mode**, and **Bonus Bets** standings graded live via ESPN.
- **Highlights & Accuracy (`js/leaderboard.js`, `js/visualizations.js`):** **Ball Knowers** vs. **Busts**, **Browse Finalized Picks** audit log, and Chart.js accuracy breakdowns by conference and team.
- **Preseason Picks & Value Bets (`js/season.js`, `js/visualizations.js`):** Full team-by-team regular season win picks, FPI/SOS banners, and FanDuel win-total variance tracking.

---

## 🏗️ Architecture & Modular Codebase

The frontend uses zero-build-step ES6+ scripts loaded cleanly in `index.html`, backed by static JSON snapshots in `data/` (generated by Python pipelines in `scripts/`) and real-time state in Firebase Realtime Database.

### Directory Tree

```text
CFB_Pick_Em/
├── index.html                                    # Root HTML skeleton, 11-tab nav & modals
├── 404.html                                      # Custom 404 fallback page
├── CHANGELOG.md                                  # Release history & feature summary
├── GEMINI.md                                     # AI workspace rules & module map
├── firebase.json                                 # Hosting config, no-cache JS/CSS headers & ignores
├── database.rules.json                           # Firebase RTDB security rules
├── .firebaserc                                   # Firebase target project mapping
├── .github/workflows/
│   ├── saturday-sickos-poller.yml                # Every-10-min Saturday live chaos poller
│   └── weekly-cfb-sync.yml                       # Sunday belt & Sickos slate sync
├── css/
│   └── styles.css                                # Tailwind additions, pick glows, responsive rules
├── js/
│   ├── firebase-config.js                        # Firebase SDK initialization & Lucide helper
│   ├── state.js                                  # Global state, team dictionaries, colors & logos
│   ├── utils.js                                  # Sport wrappers, date helpers, share & crypto auth
│   ├── components.js                             # Reusable UI components, GOTW & special badges
│   ├── api.js                                    # ESPN APIs, AP rankings & tab/sub-tab routing
│   ├── season.js                                 # Preseason predictions & conference champions
│   ├── playoffs.js                               # Live 12-team CFP bracket tree & NFL playoffs
│   ├── blind_resume.js                           # CFP Monte Carlo What-Ifs & Blind Resume test
│   ├── top25.js                                  # Community Top 25 ballot & drag-and-drop poll
│   ├── weekly.js                                 # Weekly matchup pick board & game cards
│   ├── sportsbook.js                             # Bonus bets, sticky bankroll & FanDuel totals
│   ├── modals.js                                 # ESPN live boxscores, insights & team compare
│   ├── leaderboard.js                            # Multi-mode leaderboards, highlights & audit log
│   ├── visualizations.js                         # Chart.js accuracy charts & variance tables
│   ├── trophies.js                               # CFB Title Belts & traveling trophy tracker
│   ├── rivalries.js                               # Rivalry Salt Index, Game Vault & catch-up sim
│   ├── sandbox.js                                # Custom 7-factor advanced metric sandbox
│   ├── portal.js                                 # Transfer Portal Sankey & Net WAR dashboard
│   ├── sickos.js                                 # Sickos Game of the Week & live chaos tracker
│   ├── bad_beats.js                              # Bad Beat Hall & spread cover-prob visualizer
│   ├── stadiums.js                               # Multi-sport Leaflet stadium bucket-list tracker
│   ├── home.js                                   # Multi-sport Home dashboard & Top 5 spotlight
│   ├── watch_guide.js                            # TV Watch Guide & favorite team schedules
│   ├── leagues.js                                # Multi-league registry & custom SVG league icons
│   ├── league_api.js                             # ESPN multi-league scoreboards & standings API
│   ├── league_hub.js                             # CBB/CBASE/NBA/NHL pick boards & P4/Top25 filter
│   ├── futures.js                                # Multi-league futures, awards & win totals O/U
│   ├── app.js                                    # Lifecycle bootstrapping, guest mode & RTDB sync
│   └── cache.js                                  # Client-side LocalStorage cache with TTL
├── data/
│   ├── teamsData.js                              # Team metadata and conference structures
│   ├── fallbackStats.js                          # Static fallback statistics for offline resiliency
│   ├── trophies.json                             # 9 linear belts & traveling trophy lineages
│   ├── sickos_slate.json                         # Weekly Sickos slate & standings
│   ├── sickos_live.json                          # Live Saturday chaos feed snapshot
│   ├── sandbox_matrix.json                       # 10-year z-score team metrics matrix
│   ├── portal_teams.json                         # Transfer portal Net WAR & conference flows
│   ├── cfp_simulations.json                      # 10,000-trial CFP Monte Carlo & blind resumes
│   ├── bad_beats.json                            # Historical bad beats & situational ATS trends
│   ├── venues.json                               # 262 stadiums/arenas/ballparks (CFB/NFL/NBA/NHL/MLB)
│   ├── watch_guide_teams.json                    # Watch Guide team metadata & TV mappings
│   └── rivalries/                                 # index.json + 24 rivalry detail JSON files
├── scripts/                                      # Python 3.12 CFBD/ESPN data pipelines & tests
│   ├── config.py                                 # .env loader, URL config & team normalization
│   ├── cfbd_client.py                            # Cached CollegeFootballData REST client
│   ├── firebase_sync.py                          # Firebase RTDB live_feeds publisher
│   ├── build_title_belts.py                      # Title belts & trophy history builder
│   ├── build_sickos_slate.py                     # Weekly Sickos slate builder
│   ├── poll_sickos_live.py                       # Live ESPN chaos trigger poller
│   ├── update_weekly_feeds.py                    # Combined Sunday updater
│   ├── build_rivalries.py                        # Rivalry history & Salt Index builder
│   ├── build_metric_sandbox.py                   # 10-year z-score sandbox matrix builder
│   ├── build_transfer_portal.py                  # Portal WAR & Sankey link builder
│   ├── run_cfp_monte_carlo.py                    # 10,000-trial CFP simulator & blind resume pool
│   ├── build_bad_beats.py                        # Bad beat curve & ATS trends builder
│   ├── build_venues_catalog.py                   # Multi-sport venue catalog builder
│   ├── requirements.txt                          # Python dependencies
│   └── tests/                                    # Phase 1–4 pipeline unit tests
└── .agents/                                      # Specialized agent definitions & project skills
```

### Module Responsibility Matrix

| Module | Primary Responsibility | Key Functions & State |
| :--- | :--- | :--- |
| [index.html](index.html) | Root HTML skeleton & module scripts | 11-tab nav, modals (`#share-modal`, `#rivalry-modal`), script tags |
| [css/styles.css](css/styles.css) | Custom styling, animations & theme | `:root`, `.stripe-win`, `.stripe-loss`, `.pick-glow-*`, `.logo-shadow` |
| [js/firebase-config.js](js/firebase-config.js) | Firebase initialization & Lucide helper | `firebaseConfig`, `db`, `renderIcons()` |
| [js/state.js](js/state.js) | Global state, team dictionaries & colors | `currentSport`, `currentUser`, `cfbPicks`, `rawCfbColors`, `cfbColors` |
| [js/utils.js](js/utils.js) | Sport getters, sharing, cache & crypto auth | `getActivePicks()`, `hashPassword()`, `fetchJsonWithCache()`, `copyOrShareText()` |
| [js/components.js](js/components.js) | Reusable UI rendering & GOTW engine | `renderTeamLogo()`, `renderResultBadge()`, `findGameOfTheWeek()`, `renderSpecialGameBadges()` |
| [js/api.js](js/api.js) | ESPN APIs, AP rankings & tab routing | `fetchLiveResults()`, `fetchApRankings()`, `switchTab()`, `switchLabTab()`, `switchChaosTab()` |
| [js/season.js](js/season.js) | Season predictions & conference picks | `renderSchedule()`, `renderTeamBanner()`, `loadTeams()` |
| [js/playoffs.js](js/playoffs.js) | Live 12-team CFP bracket & NFL playoffs | `renderLivePlayoffs()`, `renderCfpBracketTreeHTML()`, `pickCfpBracketWinner()`, `shareCfpBracket()` |
| [js/blind_resume.js](js/blind_resume.js) | CFP Monte Carlo What-Ifs & Blind Resume | `switchPlayoffSubMode()`, `computeCombinedWhatIfOdds()`, `initBlindResumePool()`, `revealBlindResume()` |
| [js/top25.js](js/top25.js) | Top 25 Community Ballot & consensus | `renderTop25()`, `addTop25Team()`, `saveTop25()`, `shareTop25()` |
| [js/weekly.js](js/weekly.js) | Weekly matchups, spread/moneyline picks | `renderWeeklySchedule()`, `makeWeeklyPick()`, `shareWeeklyPicks()` |
| [js/sportsbook.js](js/sportsbook.js) | Bonus bets, bankroll, over/under tracking | `renderBonusSchedule()`, `calculateBankroll()`, `submitBonusBets()`, `shareBonusBets()` |
| [js/modals.js](js/modals.js) | ESPN boxscore, insights & team compare | `openGameSummary()`, `generateInsights()`, `openCompareModal()` |
| [js/leaderboard.js](js/leaderboard.js) | Multi-mode leaderboards & highlights | `renderLeaderboard()`, `renderHighlights()`, `setLeaderboardMode()` |
| [js/visualizations.js](js/visualizations.js) | Chart.js variance & accuracy metrics | `calculateAccuracy()`, `renderVarianceTable()` |
| [js/trophies.js](js/trophies.js) | Title belts & traveling trophy timelines | `ensureTrophiesLoaded()`, `getActiveBeltHoldersForGame()`, `shareTrophyCard()` |
| [js/rivalries.js](js/rivalries.js) | Rivalry Salt Index & Game Vault charts | `ensureRivalryIndexLoaded()`, `renderRivalryCharts()`, `updateSeriesDeficitSimulation()` |
| [js/sandbox.js](js/sandbox.js) | 7-slider custom power rating builder | `runSandboxMath()`, `applySandboxPreset()`, `shareSandboxFormula()` |
| [js/portal.js](js/portal.js) | Transfer Portal Sankey & Net WAR | `renderPortalSankey()`, `renderPortalLeaderboard()`, `renderPortalTeamChurnCard()` |
| [js/sickos.js](js/sickos.js) | Sickos slate & live chaos detection | `computeClientSickosScore()`, `detectLiveChaosFromCfbGames()`, `getSickosScoreForGame()` |
| [js/bad_beats.js](js/bad_beats.js) | Bad Beat Hall & cover probability charts | `estimateClientCoverProbability()`, `renderCoverProbabilityChart()`, `initModalSummaryProbChart()` |
| [js/stadiums.js](js/stadiums.js) | Multi-sport Leaflet bucket-list tracker | `ensureVenuesLoaded()`, `toggleVenueStatus()`, `attachHistoricalTicketStub()`, `haversineMiles()` |
| [js/home.js](js/home.js) | Multi-sport Home dashboard & live polling | `fetchHomeEventsForDate()`, `refreshHomeLiveIfStale()`, `renderWatchGuideSpotlightHtml()` |
| [js/watch_guide.js](js/watch_guide.js) | TV Watch Guide & favorite teams | `renderWatchGuide()`, `getActiveWatchGuideTimeZone()` |
| [js/leagues.js](js/leagues.js) | League registry & custom SVG icons | `LEAGUE_REGISTRY`, `getLeagueConfig()`, `renderLeagueIcon()` |
| [js/league_api.js](js/league_api.js) | ESPN multi-league scoreboards & standings | `fetchDynamicLeagueScoreboard()`, `ensureDynamicRankingsDirectory()` |
| [js/league_hub.js](js/league_hub.js) | CBB/CBASE/NBA/NHL hub & P4/Top 25 filter | `renderDynamicPicksView()`, `isDynamicGameEligibleForPicks()`, `getDynamicPickableGames()` |
| [js/futures.js](js/futures.js) | Multi-league Futures Picks Engine | `FUTURES_MARKETS_BY_LEAGUE`, `setFuturePick()`, `setFutureWinTotal()`, `shareDynamicFutures()` |
| [js/app.js](js/app.js) | Main initialization, guest mode & RTDB sync | `window.onload`, `browseAsGuest()`, `login()`, `startFirebaseListeners()` |
| [js/cache.js](js/cache.js) | Local storage cache with TTL validation | `PickEmCache.get()`, `PickEmCache.set()` |

---

## 🐍 Data Pipelines & GitHub Actions Automation

Heavy historical computations (1869–present title belt lineages, 10-year z-score matrices, 10,000-trial CFP simulations, rivalry play-by-play curves, and transfer portal WAR) run offline in Python (`scripts/`) and write compact static JSON files into `data/` so the web app remains fast and zero-cost to host.

### Setup & Running Locally
```bash
python3 -m venv scripts/.venv
source scripts/.venv/bin/activate
pip install -r scripts/requirements.txt

# Optional: set CFBD_API_KEY in .env for CollegeFootballData pipelines
pytest scripts/tests/
```

### Scheduled GitHub Actions
- **[`.github/workflows/weekly-cfb-sync.yml`](.github/workflows/weekly-cfb-sync.yml):** Runs Sundays at `13:00 UTC` (plus manual `workflow_dispatch`) to rebuild `data/trophies.json` and `data/sickos_slate.json` via `scripts/update_weekly_feeds.py` and push updated snapshots.
- **[`.github/workflows/saturday-sickos-poller.yml`](.github/workflows/saturday-sickos-poller.yml):** Polls ESPN scoreboards every 10 minutes during Saturday/early-Sunday game windows via `scripts/poll_sickos_live.py` and pushes live chaos triggers to Firebase `live_feeds/sickos` (requires `CFBD_API_KEY` and `FIREBASE_SERVICE_ACCOUNT` repository secrets).

---

## 🎨 UI/UX & Responsive Design System

- **Dark-Slate Visual Theme:** High-contrast sports-bar aesthetic featuring a `slate-900` / `slate-950` surface palette, emerald accents (`#4DFFBC`), crimson alert states (`#FF4D4D`), and electric purple highlights (`#9333EA`).
- **Dynamic WCAG Luminance Engine:** Uses WCAG 2.1 relative luminance and YIQ contrast formulas (`getContrastRatio` and `getContrastYIQ` in [js/state.js](js/state.js)) to automatically calculate readable text contrast over any team's official hex color.
- **Pop-Shadow Team Logos:** Subtle CSS drop-shadow filters (`.logo-shadow`) applied across all FBS and NFL team logos.
- **Mobile-First Responsive Design:** Validated across 375px–430px phone screens through desktop displays with minimum 44px touch targets (`min-h-[44px]`), sticky headers, safe-area padding, and horizontal scroll protection on brackets, tables, and Sankey diagrams.

---

## 🔒 Security & Authentication

- **Web Crypto API Password Hashing:** Client-side SHA-256 hashing using `crypto.subtle.digest` with a localized salt prefix (`hashPassword()` in [js/utils.js](js/utils.js)). Plaintext passwords are never stored in Firebase.
- **Firebase Realtime Database Security Rules ([`database.rules.json`](database.rules.json)):**
  - `leaderboard`, `nfl_leaderboard`, and `top25/CFB/$week/$user`: Public read with per-user write paths.
  - `users/$user`: Public read; allows account creation or legacy-to-64-char SHA-256 hash migration while blocking arbitrary password overwrites.
  - `live_feeds`: Public read, `.write: false` (updated only by trusted Python pipelines using `FIREBASE_SERVICE_ACCOUNT`).
  - `bucket_list/$user` and `blind_resume/$user`: Per-user storage for stadium bucket lists, ticket stubs, and blind resume submissions.

---

## 🛠️ Getting Started Locally

No Node.js bundler or build step is required for the frontend.

```bash
git clone https://github.com/Cartermixon99/CFB_Pick_Em.git
cd CFB_Pick_Em
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser (or preview directly in Antigravity's built-in side-panel browser by typing `web`).

---

## ☁️ Pre-Deployment Verification & Publishing

```bash
# Run JS syntax checks, JSON validation across data/, and stray-file audit
./.agents/skills/firebase-deploy/scripts/pre_deploy_check.sh

# Deploy hosting and database rules
firebase deploy
```

Live Production URL: **[https://cfb-pick--em-d47c6.web.app](https://cfb-pick--em-d47c6.web.app)**

---

## 🤖 Agentic Skills & Autonomous Tooling

This project integrates specialized agentic skills and subagent configurations in `.agents/`:
- **`firebase-deploy`:** Automated pre-flight checks, rules deployment, and hosting sync.
- **`web-preview`:** Fast trigger (`web`) to boot the local HTTP server on port 8000.
- **`design-director`:** UI/UX standards, design system review, and color contrast enforcement.
- **`mobile-responsive-auditor`:** Viewport verification on 375px–430px smartphone viewports.
- **`qa-test-engineer`:** Regression testing protocols for pick state mutations, bankroll math, and bracket logic.
- **`product-optimizer`:** Subagent analyzing feature engagement and code reuse across modules.

---

## ⚖️ Disclaimer

*Carter's Pick 'Em* is an independent project created solely for entertainment, casual competition, and sports analytics tracking among friends and colleagues.

All team names, logos, mascot trademarks, AP poll data, and game statistics are property of their respective owners and organizations (including the NCAA, CFP Committee, NFL, ESPN, CFBD, and FanDuel). No affiliation, sponsorship, or commercial endorsement is claimed or implied.
