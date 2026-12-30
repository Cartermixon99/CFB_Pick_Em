        // --- APP INITIALIZATION & PERSISTENT SESSION ---
        const SAVED_SESSION_KEY = 'pickem_saved_session_v1';
        let pendingAuthNav = null;

        function saveUserSession(username, authHash) {
            try {
                if (username && authHash) {
                    localStorage.setItem(SAVED_SESSION_KEY, JSON.stringify({
                        username,
                        authHash,
                        savedAt: Date.now(),
                    }));
                }
            } catch (e) {}
        }

        function loadSavedSession() {
            try {
                const raw = localStorage.getItem(SAVED_SESSION_KEY);
                if (!raw) return null;
                const parsed = JSON.parse(raw);
                if (parsed && parsed.username && parsed.authHash) return parsed;
            } catch (e) {}
            return null;
        }

        function clearUserSession() {
            try { localStorage.removeItem(SAVED_SESSION_KEY); } catch (e) {}
        }

        function signOut() {
            clearUserSession();
            currentUser = '';
            pendingAuthNav = null;
            if (typeof resetWatchGuideUserSync === 'function') resetWatchGuideUserSync();
            browseAsGuest();
            if (typeof showSaveToast === 'function') showSaveToast('Signed out');
        }

        function promptLoginForTab(tabId, options = {}) {
            pendingAuthNav = { tabId, options };
            openLoginModal();
        }

        function closeLoginModal() {
            pendingAuthNav = null;
            const modal = document.getElementById('login-modal');
            if (modal) modal.classList.add('hidden');
        }

        function browseAsGuest() {
            closeLoginModal();
            const userChip = document.getElementById('user-display');
            const userLabel = document.getElementById('current-username');
            if (userChip && userLabel) {
                userLabel.innerText = 'Sign In';
                userChip.classList.remove('hidden');
                userChip.classList.add('flex', 'cursor-pointer');
                userChip.onclick = openLoginModal;
            }
            if (typeof ensureWatchGuideUserSync === 'function') ensureWatchGuideUserSync();
            switchTab('home');
        }

        function openLoginModal() {
            const modal = document.getElementById('login-modal');
            if (modal) {
                modal.classList.remove('hidden');
                const u = document.getElementById('username-input');
                if (u) setTimeout(() => u.focus(), 50);
            }
            if (typeof renderIcons === 'function') renderIcons();
        }

        window.onload = () => {
            const params = new URLSearchParams(window.location.search);
            const initialTab = params.get('tab');
            const initialSub = params.get('sub');
            const initialSport = params.get('sport');

            const savedSession = loadSavedSession();
            if (savedSession) {
                completeUserSignIn(savedSession.username, { skipNav: Boolean(initialTab) });
                if (typeof db !== 'undefined') {
                    db.ref('users/' + savedSession.username).once('value').then(snap => {
                        const stored = snap.val()?.password;
                        if (!snap.exists() || stored !== savedSession.authHash) {
                            signOut();
                        }
                    }).catch(() => {});
                }
            }

            if (initialTab === 'thelab') {
                if (!savedSession) browseAsGuest();
                switchTab('thelab', { sub: initialSub || 'cfblab' });
            } else if (initialTab === 'lab') {
                if (initialSub) activeLabSubTab = initialSub;
                if (!savedSession) browseAsGuest();
                switchTab('thelab', { sub: 'cfblab' });
            } else if (initialTab === 'chaos') {
                if (initialSub) activeChaosSubTab = initialSub;
                if (!savedSession) browseAsGuest();
                switchTab('thelab', { sub: 'chaos' });
            } else if (initialTab === 'stadiums') {
                if (!savedSession) browseAsGuest();
                switchTab('thelab', { sub: 'stadiums' });
            } else if (initialTab === 'watchguide') {
                if (initialSub && typeof setWatchGuideSubTab === 'function') setWatchGuideSubTab(initialSub, true);
                if (!savedSession) browseAsGuest();
                switchTab('watchguide');
            } else if (initialTab === 'league' || ['cfb', 'nfl', 'cbb', 'cbase', 'nba', 'nhl'].includes(String(initialTab || '').toLowerCase())) {
                if (!savedSession) browseAsGuest();
                const sport = initialSport || (['cfb', 'nfl', 'cbb', 'cbase', 'nba', 'nhl'].includes(String(initialTab || '').toLowerCase()) ? initialTab : 'CFB');
                switchTab('league', { sport, sub: initialSub || 'picks' });
            } else if (initialTab === 'playoffs') {
                if (!savedSession) browseAsGuest();
                switchTab('league', { sport: initialSport || 'CFB', sub: 'playoffs' });
            } else if (initialTab === 'preseason' && initialSub === 'playoffs') {
                const mode = params.get('mode');
                if (mode && typeof playoffSubMode !== 'undefined') playoffSubMode = mode;
                activePreseasonSubTab = 'playoffs';
                if (!savedSession) browseAsGuest();
                switchTab('league', { sport: initialSport || 'CFB', sub: 'season' });
            } else if (!savedSession) {
                browseAsGuest();
            }
            for(let w = 1; w <= 15; w++) cfbGamesByWeek[w] = [];
            for(let w = 1; w <= 18; w++) nflGamesByWeek[w] = [];
            fetchLiveResults();
            setInterval(refreshTop25Week, 30000);
            setTimeout(() => {
                if (typeof ensureTrophiesLoaded === 'function') ensureTrophiesLoaded().catch(() => {});
                if (typeof ensureSickosLoaded === 'function') ensureSickosLoaded().catch(() => {});
            }, 1500);
        };
        
        function startFirebaseListeners() {
            db.ref('leaderboard').on('value', (snapshot) => {
                cfbLeaderboardData = [];
                snapshot.forEach(child => { cfbLeaderboardData.push(child.val()); });
                if (currentSport === 'CFB') {
                    if (currentUser) {
                        renderLeaderboard();
                        calculateAccuracy();
                        renderHighlights();
                        const weeklySec = document.getElementById('section-weekly');
                        if (weeklySec && !weeklySec.classList.contains('hidden')) renderWeeklySchedule();
                    }
                    const playoffSec = document.getElementById('section-playoffs');
                    if (playoffSec && !playoffSec.classList.contains('hidden') && typeof renderLivePlayoffs === 'function') renderLivePlayoffs();
                }
            }, (error) => console.error('CFB leaderboard sync failed:', error));
            db.ref('nfl_leaderboard').on('value', (snapshot) => {
                nflLeaderboardData = [];
                snapshot.forEach(child => { nflLeaderboardData.push(child.val()); });
                if (currentUser && currentSport === 'NFL') {
                    renderLeaderboard();
                    calculateAccuracy();
                    renderHighlights();
                    const weeklySec = document.getElementById('section-weekly');
                    if (weeklySec && !weeklySec.classList.contains('hidden')) renderWeeklySchedule();
                    const playoffSec = document.getElementById('section-playoffs');
                    if (playoffSec && !playoffSec.classList.contains('hidden') && typeof renderLivePlayoffs === 'function') renderLivePlayoffs();
                }
            }, (error) => console.error('NFL leaderboard sync failed:', error));
            db.ref('top25/CFB').on('value', (snapshot) => {
                top25Submissions = snapshot.val() || {};
                if (currentUser) renderTop25();
            }, (error) => console.error('Top 25 sync failed:', error));
        }

        async function hashPassword(username, password) {
            const salt = "cfb_pickem_salt_v1_";
            const encoder = new TextEncoder();
            const data = encoder.encode(salt + username.toLowerCase() + ":" + password);
            const hashBuffer = await crypto.subtle.digest("SHA-256", data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        }

        function completeUserSignIn(username, options = {}) {
            currentUser = username;
            startPickAutosave();
            const loginModal = document.getElementById('login-modal');
            if (loginModal) loginModal.classList.add('hidden');
            const userLabel = document.getElementById('current-username');
            if (userLabel) userLabel.innerText = currentUser;
            const userChip = document.getElementById('user-display');
            if (userChip) {
                userChip.classList.remove('hidden');
                userChip.classList.add('flex', 'cursor-pointer');
                userChip.title = `Signed in as ${currentUser} (click to sign out)`;
                userChip.onclick = () => {
                    if (confirm(`Sign out of ${currentUser}?`)) signOut();
                };
            }
            if (typeof stadiumListenerAttached !== 'undefined') stadiumListenerAttached = false;
            if (typeof ensureVenuesLoaded === 'function' && !document.getElementById('section-stadiums')?.classList.contains('hidden')) {
                renderStadiumsView();
            }
            if (typeof resetWatchGuideUserSync === 'function') {
                resetWatchGuideUserSync();
            }
            if (typeof initAllDynamicLeagueSync === 'function') {
                initAllDynamicLeagueSync();
            }

            if (!options.skipNav) {
                const targetNav = pendingAuthNav;
                pendingAuthNav = null;
                if (targetNav && targetNav.tabId) {
                    switchTab(targetNav.tabId, targetNav.options || {});
                } else {
                    switchTab('home');
                }
            }

            if (typeof db !== 'undefined') {
                db.ref('leaderboard/' + currentUser).once('value').then(snap => {
                    const dbData = snap.val();
                    cfbPicks = (dbData && dbData.picks) ? dbData.picks : (JSON.parse(localStorage.getItem('cfbPicks_2026_User_' + currentUser)) || {});
                    cfbWeeklyPicks = (dbData && dbData.weeklyPicks) ? dbData.weeklyPicks : (JSON.parse(localStorage.getItem('cfbPicks_2026_Weekly_' + currentUser)) || {});
                    cfbPlayoffPicks = (dbData && dbData.playoffPicks) ? dbData.playoffPicks : (JSON.parse(localStorage.getItem('cfbPlayoffPicks_2026_User_' + currentUser)) || {});
                    cfbBracketPicks = (dbData && dbData.cfpBracketPicks) ? dbData.cfpBracketPicks : (JSON.parse(localStorage.getItem('cfbBracketPicks_2026_User_' + currentUser)) || {});
                    cfbBonusBets = (dbData && dbData.bonusBets) ? dbData.bonusBets : (JSON.parse(localStorage.getItem('cfbBonusBets_2026_User_' + currentUser)) || {});
                    refreshApp();
                });

                db.ref('nfl_leaderboard/' + currentUser).once('value').then(snap => {
                    const dbData = snap.val();
                    nflPicks = (dbData && dbData.picks) ? dbData.picks : (JSON.parse(localStorage.getItem('nflPicks_2026_User_' + currentUser)) || {});
                    nflWeeklyPicks = (dbData && dbData.weeklyPicks) ? dbData.weeklyPicks : (JSON.parse(localStorage.getItem('nflPicks_2026_Weekly_' + currentUser)) || {});
                    nflPlayoffPicks = (dbData && dbData.playoffPicks) ? dbData.playoffPicks : (JSON.parse(localStorage.getItem('nflPlayoffPicks_2026_User_' + currentUser)) || {});
                    nflBonusBets = (dbData && dbData.bonusBets) ? dbData.bonusBets : (JSON.parse(localStorage.getItem('nflBonusBets_2026_User_' + currentUser)) || {});
                    refreshApp();
                });

                db.ref('top25/CFB').once('value').then(snap => {
                    top25Submissions = snap.val() || {};
                    refreshApp();
                });
            }
        }

        async function login() {
            const usernameInput = document.getElementById('username-input').value.trim();
            const passwordInput = document.getElementById('password-input').value.trim();
            const errorText = document.getElementById('login-error');
            
            if (!usernameInput || !passwordInput) {
                if(errorText) { errorText.innerText = "Please enter both a username and password."; errorText.classList.remove('hidden'); }
                return;
            }
            
            try {
                const hashedPassword = await hashPassword(usernameInput, passwordInput);
                const snapshot = await db.ref('users/' + usernameInput).once('value');
                
                if (snapshot.exists()) {
                    const stored = snapshot.val()?.password;
                    if (stored === hashedPassword) {
                        // Password verified with secure hash
                    } else if (stored === passwordInput) {
                        // Matches legacy plaintext password: automatically upgrade in database to secure hash
                        await db.ref('users/' + usernameInput).update({ password: hashedPassword });
                    } else {
                        if(errorText) { errorText.innerText = "Incorrect password. Please try again."; errorText.classList.remove('hidden'); }
                        return;
                    }
                } else {
                    // New user registration
                    await db.ref('users/' + usernameInput).set({ password: hashedPassword });
                }

                if (errorText) errorText.classList.add('hidden');
                saveUserSession(usernameInput, hashedPassword);
                completeUserSignIn(usernameInput);
            } catch (error) {
                console.error('Login failed:', error);
                if (errorText) {
                    errorText.innerText = error && error.code === 'PERMISSION_DENIED'
                        ? 'Account access is currently blocked by the database rules. Please try again after the database is redeployed.'
                        : 'Unable to connect to the account service. Please try again.';
                    errorText.classList.remove('hidden');
                }
            }
        }

        function refreshApp() {
            checkPreseasonLockout();
            determineCurrentWeek();
            const teamSel = document.getElementById('team-select');
            if (teamSel && teamSel.value) {
                renderSchedule();
                updateProgressUI();
            }
            const weeklySec = document.getElementById('section-weekly');
            if (weeklySec && !weeklySec.classList.contains('hidden')) renderWeeklySchedule();
            const bonusSec = document.getElementById('section-bonus');
            if (bonusSec && !bonusSec.classList.contains('hidden')) renderBonusSchedule();
            const playoffSec = document.getElementById('section-playoffs');
            if (playoffSec && !playoffSec.classList.contains('hidden') && typeof renderLivePlayoffs === 'function') renderLivePlayoffs();
            const homeSec = document.getElementById('section-home');
            if (homeSec && !homeSec.classList.contains('hidden') && typeof renderHomeView === 'function') renderHomeView(true);
            renderLeaderboard();
            calculateAccuracy();
        }

        function checkPreseasonLockout() {
            const isLocked = isSeasonLocked();
            const lockoutBanner = document.getElementById('lockout-banner');
            const macroContainer = document.getElementById('macro-container');
            const submitBtn = document.getElementById('submit-btn');
            if (isLocked) {
                if(lockoutBanner) lockoutBanner.classList.remove('hidden');
                if(macroContainer) macroContainer.classList.add('hidden');
                if(submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.className = "bg-slate-400 text-white font-black text-lg py-4 px-12 rounded-full shadow-sm cursor-not-allowed w-full md:w-auto";
                    submitBtn.innerText = "Submissions Locked";
                }
            } else {
                if(lockoutBanner) lockoutBanner.classList.add('hidden');
                if(macroContainer) macroContainer.classList.remove('hidden');
                if(submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.className = "bg-indigo-600 hover:bg-indigo-700 text-white font-black text-lg py-4 px-12 rounded-full shadow-lg transition-all transform hover:scale-105 w-full md:w-auto";
                    submitBtn.innerText = "Save Picks to Global Leaderboard";
                }
            }
            return isLocked;
        }

        function showSaveToast(message = "Picks Saved Locally") {
            const toast = document.getElementById('save-toast');
            const toastText = document.getElementById('save-toast-text');
            if (toastText) toastText.innerText = message;
            if (toast) {
                toast.classList.remove('translate-y-20', 'opacity-0');
                setTimeout(() => { toast.classList.add('translate-y-20', 'opacity-0'); }, 2500);
            }
        }

        function submitSeasonPicks() {
            if (!currentUser) return openLoginModal();
            if (isSeasonLocked()) return alert("The season has started. Submissions are locked.");
            const path = currentSport === 'CFB' ? 'leaderboard/' : 'nfl_leaderboard/';
            const p = getActivePicks();
            db.ref(path + currentUser).update({ username: currentUser, picks: p, timestamp: new Date().toISOString() })
            .then(() => { pickChangeVersions[currentSport].preseason = 0; alert(`Success! Picks submitted to Global Leaderboard.`); })
            .catch((error) => alert("Error saving picks."));
        }

        function submitWeeklyPicks() {
            if (!currentUser) return openLoginModal();
            const path = currentSport === 'CFB' ? 'leaderboard/' : 'nfl_leaderboard/';
            const wp = getActiveWeeklyPicks();
            db.ref(path + currentUser).update({ username: currentUser, weeklyPicks: wp, timestamp: new Date().toISOString() })
            .then(() => { pickChangeVersions[currentSport].weekly = 0; alert(`Success! Week's picks safely stored to Leaderboard.`); })
            .catch((error) => alert("Error saving picks."));
        }

        function submitBonusBets() {
            if (!currentUser) return openLoginModal();
            const path = currentSport === 'CFB' ? 'leaderboard/' : 'nfl_leaderboard/';
            const bonusBets = currentSport === 'CFB' ? cfbBonusBets : nflBonusBets;
            db.ref(path + currentUser).update({ username: currentUser, bonusBets, timestamp: new Date().toISOString() })
                .then(() => alert('Success! Bonus bets saved to the leaderboard.'))
                .catch(() => alert('Error saving bonus bets.'));
        }

