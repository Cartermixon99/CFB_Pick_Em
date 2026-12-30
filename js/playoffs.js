        // --- PLAYOFF PREDICTIONS ---
        function playoffState() {
            const state = currentSport === 'CFB' ? cfbPlayoffPicks : nflPlayoffPicks;
            if (!state.games) state.games = {};
            return state;
        }

        function playoffKey(sport, round, gameNumber) {
            return `${sport}-PLAYOFF-${round}-${gameNumber}`;
        }

        function regularGameKey(team, opponent) {
            return [team, opponent].sort().join(' vs ');
        }

        function projectedCfbTeams() {
            const records = {};
            Object.values(cfbTeams).flat().forEach(team => records[team] = { team, wins: 0, games: 0, conferenceWins: 0, sos: fpiSosRank[team] || 85 });
            for (const conference in cfbScheduleData) {
                for (const team in cfbScheduleData[conference]) {
                    cfbScheduleData[conference][team].forEach(item => {
                        const opponent = parseScheduleItem(item).opponent;
                        const key = regularGameKey(team, opponent);
                        if (records[team] && records[opponent]) records[team].games++;
                        if (cfbPicks[key] === team) records[team].wins++;
                        if (cfbGameMeta[key] && cfbGameMeta[key].conference === conference && cfbPicks[key] === team) records[team].conferenceWins++;
                    });
                }
            }
            return Object.values(records).sort((a, b) => b.wins - a.wins || b.conferenceWins - a.conferenceWins || a.sos - b.sos || a.team.localeCompare(b.team));
        }

        function cfbChampionships() {
            const records = projectedCfbTeams();
            const champions = {};
            for (const conference of ['SEC', 'Big Ten', 'Big 12', 'ACC']) {
                const eligible = records.filter(r => cfbTeams[conference].includes(r.team) && r.team !== 'Notre Dame');
                champions[conference] = eligible.slice().sort((a, b) => b.conferenceWins - a.conferenceWins || a.sos - b.sos || b.wins - a.wins).slice(0, 2).map(r => r.team);
            }
            return champions;
        }

        function renderTeamOption(team, selected, disabled = false) {
            return `<option value="${team}" ${team === selected ? 'selected' : ''} ${disabled ? 'disabled' : ''}>${team}</option>`;
        }

        function cfbBracketRounds(field, state) {
            const seeded = field.concat(['Group of 6 Champion']);
            const rounds = [[[{ team: seeded[7], seed: 8 }, { team: seeded[8], seed: 9 }], [{ team: seeded[6], seed: 7 }, { team: seeded[9], seed: 10 }], [{ team: seeded[5], seed: 6 }, { team: seeded[10], seed: 11 }], [{ team: seeded[4], seed: 5 }, { team: seeded[11], seed: 12 }]]];
            const priorWinner = (round, game) => {
                const picked = state.games[playoffKey('CFB', round, game)];
                return rounds[round][game].find(entry => entry.team === picked) || { team: null, seed: null };
            };
            rounds.push([[{ team: seeded[0], seed: 1 }, priorWinner(0, 0)], [{ team: seeded[3], seed: 4 }, priorWinner(0, 3)], [{ team: seeded[1], seed: 2 }, priorWinner(0, 1)], [{ team: seeded[2], seed: 3 }, priorWinner(0, 2)]]);
            rounds.push([[priorWinner(1, 0), priorWinner(1, 1)], [priorWinner(1, 2), priorWinner(1, 3)]]);
            rounds.push([[priorWinner(2, 0), priorWinner(2, 1)]]);
            return rounds;
        }

        function nflProjectedSeeds() {
            const records = {};
            nflTeams.NFL.forEach(team => records[team] = { team, wins: 0, sos: 0 });
            for (const team in nflScheduleData.NFL) {
                nflScheduleData.NFL[team].forEach(item => {
                    const parsed = parseScheduleItem(item);
                    const key = generateNflRegularKey(team, parsed.opponent, parsed.prefix);
                    if (nflPicks[key] === team) records[team].wins++;
                });
            }
            for (const team in nflScheduleData.NFL) {
                const opponents = nflScheduleData.NFL[team].map(item => parseScheduleItem(item).opponent).filter(opponent => records[opponent]);
                records[team].sos = opponents.length ? opponents.reduce((total, opponent) => total + records[opponent].wins, 0) / opponents.length : 0;
            }
            const divisionWinners = [];
            for (const division in nflDivisions) {
                divisionWinners.push(nflDivisions[division].map(team => records[team]).sort((a, b) => b.wins - a.wins || b.sos - a.sos || a.team.localeCompare(b.team))[0]);
            }
            const wildCards = Object.values(records).filter(r => !divisionWinners.some(w => w.team === r.team)).sort((a, b) => b.wins - a.wins || b.sos - a.sos || a.team.localeCompare(b.team));
            const afc = divisionWinners.filter(r => Object.keys(nflDivisions).find(d => nflDivisions[d].includes(r.team)).startsWith('AFC'));
            const nfc = divisionWinners.filter(r => { const d = Object.keys(nflDivisions).find(name => nflDivisions[name].includes(r.team)); return d.startsWith('NFC'); });
            const afcWildCards = wildCards.filter(r => Object.keys(nflDivisions).find(d => nflDivisions[d].includes(r.team)).startsWith('AFC'));
            const nfcWildCards = wildCards.filter(r => Object.keys(nflDivisions).find(d => nflDivisions[d].includes(r.team)).startsWith('NFC'));
            return { AFC: afc.sort((a, b) => b.wins - a.wins || b.sos - a.sos).concat(afcWildCards.slice(0, 3)).slice(0, 7), NFC: nfc.sort((a, b) => b.wins - a.wins || b.sos - a.sos).concat(nfcWildCards.slice(0, 3)).slice(0, 7) };
        }

        function generateNflRegularKey(team, opponent, prefix) {
            if (prefix === 'VS. (Neutral)') return [team, opponent].sort().join(' vs ') + ' (Neutral)';
            return prefix === 'at' ? `${team} at ${opponent}` : `${opponent} at ${team}`;
        }

        function gamesafeSeed(field, team) {
            const index = field.findIndex(entry => entry.team === team);
            return index >= 0 ? index + 1 : null;
        }

        function playoffPick(key, team) {
            if (isSeasonLocked()) {
                alert("Playoff predictions are locked for the season.");
                return;
            }
            if (!team) return;
            const state = playoffState();
            state.games[key] = team;
            if (key.includes('-CHAMPIONSHIP')) {
                state.champions[key.replace('CFB-', '').replace('-CHAMPIONSHIP', '')] = team;
                Object.keys(state.games).forEach(gameKey => { if (gameKey.startsWith('CFB-PLAYOFF-')) delete state.games[gameKey]; });
            }
            const roundMatch = key.match(/PLAYOFF-(\d+)-/);
            if (roundMatch) {
                const round = Number(roundMatch[1]);
                const bracketPrefix = key.split('-PLAYOFF-')[0] + '-PLAYOFF-';
                Object.keys(state.games).forEach(gameKey => {
                    const laterRound = gameKey.match(/PLAYOFF-(\d+)-/);
                    if (gameKey.startsWith(bracketPrefix) && laterRound && Number(laterRound[1]) > round) delete state.games[gameKey];
                });
                if (currentSport === 'NFL' && key.startsWith('NFL-AFC-PLAYOFF-') || currentSport === 'NFL' && key.startsWith('NFL-NFC-PLAYOFF-')) delete state.games[playoffKey('NFL', 3, 0)];
            }
            localStorage.setItem(`${currentSport.toLowerCase()}PlayoffPicks_2026_User_${currentUser}`, JSON.stringify(state));
            markPicksDirty('playoffs');
            savePickImmediately('playoffPicks', state);
            renderPlayoffs();
        }

        function savePlayoffPicks() {
            if (isSeasonLocked()) {
                alert("Playoff predictions are locked for the season.");
                return;
            }
            const state = playoffState();
            const path = currentSport === 'CFB' ? 'leaderboard/' : 'nfl_leaderboard/';
            localStorage.setItem(`${currentSport.toLowerCase()}PlayoffPicks_2026_User_${currentUser}`, JSON.stringify(state));
            db.ref(path + currentUser).update({ playoffPicks: state, timestamp: new Date().toISOString() }).then(() => { pickChangeVersions[currentSport].playoffs = 0; showSaveToast(); }).catch(() => alert('Error saving playoff predictions.'));
        }

        function renderMatchup(key, teamA, teamB, label, seedA = null, seedB = null) {
            const picked = playoffState().games[key];
            if (!teamA && !teamB) return `<div class="border border-dashed border-slate-300 rounded-md p-4 text-center text-slate-400 font-bold">${label}<br>Waiting for previous round</div>`;
            const options = [teamA, teamB].filter(Boolean);
            const locked = isSeasonLocked();
            return `<div class="border border-slate-200 rounded-md p-3 bg-white shadow-sm"><p class="text-xs uppercase tracking-widest text-slate-400 font-black mb-2">${label}</p><div class="grid gap-2">${options.map(team => playoffTeamButton(key, team, picked === team, team === teamA ? seedA : seedB, locked)).join('')}</div></div>`;
        }

        function playoffTeamButton(key, team, selected = false, seed = null, locked = false) {
            const colors = getActiveColors()[team] || { primary: '#E2E8F0', secondary: '#1E293B' };
            const logo = teamLogos[team] ? `<img src="${teamLogos[team]}" alt="${team} logo" class="w-7 h-7 object-contain logo-shadow shrink-0">` : '<span class="w-7 h-7 rounded bg-black/10 shrink-0"></span>';
            return `<button onclick="${locked ? '' : `playoffPick('${key}', '${team}')`}" class="flex items-center gap-3 text-left px-3 py-2 rounded font-black border transition-all ${selected ? 'ring-2 ring-purple-600 ring-offset-1 shadow-md' : 'hover:brightness-95'} ${locked ? 'opacity-60 cursor-not-allowed' : ''}" style="background-color:${colors.primary};color:${colors.secondary}" ${locked ? 'disabled' : ''}>${seed ? `<span class="text-xs font-black opacity-70">#${seed}</span>` : ''}${logo}<span class="truncate">${team}</span>${selected ? '<span class="ml-auto text-[10px] uppercase tracking-wider font-black px-1.5 py-0.5 rounded bg-white text-slate-900 shadow-sm">WINNER</span>' : ''}</button>`;
        }

        function renderCfbPlayoffs() {
            const state = playoffState();
            const champs = cfbChampionships();
            if (!state.champions) state.champions = {};
            const records = projectedCfbTeams();
            const top25 = records.slice(0, 25).map(r => r.team);
            const locks = [];
            let championshipHTML = '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
            Object.keys(champs).forEach(conference => {
                const teams = champs[conference];
                const selected = state.champions[conference] || '';
                if (selected && !locks.includes(selected)) locks.push(selected);
                championshipHTML += `<div class="border border-slate-200 rounded-md p-4 bg-white shadow-sm"><p class="font-black text-slate-900 mb-3">${conference} Championship</p><div class="grid gap-2">${teams.map(team => playoffTeamButton(`CFB-${conference}-CHAMPIONSHIP`, team, selected === team, null, isSeasonLocked())).join('')}</div><p class="text-xs text-slate-500 mt-3">Projected finalists</p></div>`;
            });
            championshipHTML += '</div>';
            let candidateOrder = Array.isArray(state.candidateOrder) ? state.candidateOrder.filter(team => top25.includes(team)) : [];
            candidateOrder = candidateOrder.concat(top25.filter(team => !candidateOrder.includes(team)));
            candidateOrder = candidateOrder.filter(team => !Object.values(state.champions || {}).includes(team) || locks.includes(team));
            locks.forEach(team => {
                if (!candidateOrder.includes(team)) candidateOrder.splice(Math.min(10, candidateOrder.length), 0, team);
            });
            state.candidateOrder = candidateOrder.slice(0, 25);
            const field = state.candidateOrder.slice(0, 11);
            state.field = field;
            let fieldHTML = '<div class="space-y-2">';
            for (let index = 0; index < 25; index++) {
                const team = state.candidateOrder[index];
                const locked = locks.includes(team);
                const inField = index < 11;
                const colors = getActiveColors()[team] || { primary: '#E2E8F0', secondary: '#1E293B' };
                const logo = teamLogos[team] ? `<img src="${teamLogos[team]}" alt="${team} logo" class="w-8 h-8 object-contain logo-shadow shrink-0">` : '<span class="w-8 h-8 rounded bg-black/10 shrink-0"></span>';
                const record = records.find(item => item.team === team);
                const seasonLocked = isSeasonLocked();
                fieldHTML += `<div class="flex flex-wrap items-center gap-2 p-2 rounded-md border ${inField ? 'border-blue-500 shadow-sm ring-1 ring-blue-500' : 'border-slate-200 opacity-75'}" style="background-color:${colors.primary};color:${colors.secondary}"><span class="w-8 font-black">${index + 1}</span>${logo}<span class="flex-1 min-w-[8rem] font-black truncate">${team}</span><span class="text-xs font-black whitespace-nowrap">${record.wins}-${Math.max(0, 12 - record.wins)}</span><span class="text-xs font-black whitespace-nowrap">SOS #${record.sos}</span>${locked ? '<span class="text-xs font-black">LOCK</span>' : ''}<button onclick="moveCfbCandidate(${index}, -1)" ${seasonLocked ? 'disabled' : ''} class="px-2 py-1 rounded bg-black/15 ${seasonLocked ? 'opacity-40 cursor-not-allowed' : 'hover:bg-black/25'}" title="Move up">↑</button><button onclick="moveCfbCandidate(${index}, 1)" ${seasonLocked ? 'disabled' : ''} class="px-2 py-1 rounded bg-black/15 ${seasonLocked ? 'opacity-40 cursor-not-allowed' : 'hover:bg-black/25'}" title="Move down">↓</button><span class="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-black/20">${inField ? 'CFP' : 'Bubble'}</span></div>`;
            }
            fieldHTML += '</div>';
            const rounds = cfbBracketRounds(field, state);
            let bracketHTML = '<div class="grid grid-cols-1 md:grid-cols-4 gap-4">';
            rounds.forEach((round, roundIndex) => { bracketHTML += `<div><h3 class="font-black text-slate-900 mb-3">${['First Round', 'Quarterfinals', 'Semifinals', 'National Championship'][roundIndex]}</h3><div class="space-y-3">`; round.forEach((match, matchIndex) => { const key = playoffKey('CFB', roundIndex, matchIndex); const a = match[0]; const b = match[1]; bracketHTML += renderMatchup(key, a && a.team, b && b.team, `Game ${matchIndex + 1}`, a && a.seed, b && b.seed); }); bracketHTML += '</div></div>'; });
            bracketHTML += '</div>';
            document.getElementById('playoff-summary').innerHTML = '<h3 class="text-lg font-black mb-3">Conference Championships</h3>' + championshipHTML;
            document.getElementById('playoff-content').innerHTML = `<div class="border-t border-slate-200 pt-5"><h3 class="text-lg font-black mb-2 text-slate-900">CFP Field</h3><p class="text-sm text-slate-500 mb-3">Top 25 candidates are shown in order. Only 1-11 qualify; spot 12 is reserved for the Group of 6 champion. Conference champions remain locked in the top 11.</p>${fieldHTML}</div><div class="border-t border-slate-200 pt-5"><h3 class="text-lg font-black mb-3 text-slate-900">CFP Bracket</h3>${bracketHTML}</div>`;
        }

        function changeCfbField(index, team) { const state = playoffState(); if (!state.field.includes(team)) { state.field[index] = team; savePickImmediately('playoffPicks', state); } renderPlayoffs(); }
        function moveCfbRank(index, direction) { const state = playoffState(); const target = index + direction; if (target < 0 || target >= state.field.length) return; [state.field[index], state.field[target]] = [state.field[target], state.field[index]]; savePickImmediately('playoffPicks', state); renderPlayoffs(); }
        function moveCfbCandidate(index, direction) {
            if (isSeasonLocked()) {
                alert("Playoff predictions are locked for the season.");
                return;
            }
            const state = playoffState(); const target = index + direction; if (target < 0 || target >= state.candidateOrder.length) return; const locks = locksForCfb(); if (target === 11 && index === 10 && locks.includes(state.candidateOrder[index])) return; if (target === 10 && index === 11 && locks.includes(state.candidateOrder[target])) return; [state.candidateOrder[index], state.candidateOrder[target]] = [state.candidateOrder[target], state.candidateOrder[index]]; localStorage.setItem(`cfbPlayoffPicks_2026_User_${currentUser}`, JSON.stringify(state)); markPicksDirty('playoffs'); savePickImmediately('playoffPicks', state); renderPlayoffs(); }
        function locksForCfb() { const state = playoffState(); return Object.values(state.champions || {}).filter(Boolean); }

        function renderNflPlayoffs() {
            const seeds = nflProjectedSeeds();
            const state = playoffState();
            let html = '<div class="grid grid-cols-1 gap-8">';
            ['AFC', 'NFC'].forEach(conference => {
                const field = seeds[conference];
                html += `<div class="border border-slate-200 rounded-md p-5 bg-white shadow-sm"><h3 class="text-xl font-black mb-3 text-slate-900">${conference} Playoff Seeds</h3><ol class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2 mb-6">${field.map((r, i) => `<li class="flex justify-between bg-slate-50 border border-slate-200 rounded p-2.5 text-sm"><span><b>${i + 1}.</b> ${r.team}</span><span class="font-black text-blue-600 ml-2">${r.wins}-${Math.max(0, 17 - r.wins)}</span></li>`).join('')}</ol><div class="grid grid-cols-1 md:grid-cols-3 gap-4">`;
                const games = [[[{ team: field[1]?.team, seed: 2 }, { team: field[6]?.team, seed: 7 }], [{ team: field[2]?.team, seed: 3 }, { team: field[5]?.team, seed: 6 }], [{ team: field[3]?.team, seed: 4 }, { team: field[4]?.team, seed: 5 }]], [[{ team: field[0]?.team, seed: 1 }, null], [null, null]], [[null, null]]];
                games.forEach((round, roundIndex) => { html += `<div class="flex flex-col gap-3"><h4 class="font-black text-slate-700">${['Wild Card', 'Divisional', 'Conference Championship'][roundIndex]}</h4><div class="flex flex-col justify-around gap-3 flex-1">`; round.forEach((match, matchIndex) => { const key = playoffKey(`NFL-${conference}`, roundIndex, matchIndex); let a = match[0]; let b = match[1]; if (roundIndex === 1) { const wildCardWinners = [0, 1, 2].map(game => { const winner = state.games[playoffKey(`NFL-${conference}`, 0, game)]; return games[0][game].find(entry => entry && entry.team === winner); }).filter(Boolean).sort((left, right) => right.seed - left.seed); if (matchIndex === 0) { a = { team: field[0]?.team, seed: 1 }; b = wildCardWinners[0] || null; } else { a = wildCardWinners[1] || null; b = wildCardWinners[2] || null; } } if (roundIndex === 2) { const first = state.games[playoffKey(`NFL-${conference}`, 1, 0)]; const second = state.games[playoffKey(`NFL-${conference}`, 1, 1)]; a = first ? { team: first, seed: gamesafeSeed(field, first) } : null; b = second ? { team: second, seed: gamesafeSeed(field, second) } : null; } html += renderMatchup(key, a && a.team, b && b.team, `${conference} Game ${matchIndex + 1}`, a && a.seed, b && b.seed); }); html += '</div></div>'; });
                html += '</div></div>';
            });
            const afcChampion = state.games[playoffKey('NFL-AFC', 2, 0)];
            const nfcChampion = state.games[playoffKey('NFL-NFC', 2, 0)];
            const afcSeed = gamesafeSeed(seeds.AFC, afcChampion);
            const nfcSeed = gamesafeSeed(seeds.NFC, nfcChampion);
            html += `<div class="border-t border-slate-200 pt-5"><h3 class="text-xl font-black mb-3 text-slate-900">Super Bowl</h3>${renderMatchup(playoffKey('NFL', 3, 0), afcChampion, nfcChampion, 'NFL Championship', afcSeed, nfcSeed)}</div></div><p class="text-xs text-slate-500 mt-5">Division winners receive seeds 1-4; the next three teams are wild cards. Ties use projected win total, then the higher projected strength of schedule.</p>`;
            document.getElementById('playoff-summary').innerHTML = '<h3 class="text-lg font-black mb-3 text-slate-900">NFL Playoff Field</h3>';
            document.getElementById('playoff-content').innerHTML = html;
        }

        function renderPlayoffs() {
            if (!currentUser) {
                const summary = document.getElementById('playoff-summary');
                const content = document.getElementById('playoff-content');
                if (summary) summary.innerHTML = '';
                if (content) content.innerHTML = renderEmptyState('Sign In to Save Bracket Picks', 'Use the Sign In button in the header to unlock personal bracket picks, or explore What-If Odds & Blind Resume above.', 'trophy');
                renderIcons();
                return;
            }
            if (currentSport === 'CFB') renderCfbPlayoffs(); else renderNflPlayoffs();
            renderIcons();
        }

        // ==========================================
        // LIVE 2026 12-TEAM CFP PLAYOFF BRACKET TAB
        // ==========================================
        let livePlayoffViewMode = 'auto'; // 'auto' | 'rounds' | 'tree'
        let livePlayoffActiveRound = null; // 0..3

        const CFP_BRACKET_NODES = [
            // Round 0: First Round (Top Half -> Bottom Half)
            {
                id: 'R1_0', round: 0, order: 0, eventId: '401874295',
                label: 'First Round • Game 1', bowl: 'Campus Site • Provo, UT',
                defaultDate: '2026-12-19T01:00:00Z',
                top: { team: 'Indiana', seed: 9, record: '11-2' },
                bottom: { team: 'BYU', seed: 8, record: '10-2' },
                feedsInto: 'QF_0', feedSlot: 'bottom', feedLabel: 'Peach Bowl vs #1 Georgia'
            },
            {
                id: 'R1_1', round: 0, order: 1, eventId: '401874297',
                label: 'First Round • Game 2', bowl: 'Campus Site • Austin, TX',
                defaultDate: '2026-12-19T20:30:00Z',
                top: { team: 'Boise State', seed: 12, record: '11-2' },
                bottom: { team: 'Texas', seed: 5, record: '10-3' },
                feedsInto: 'QF_1', feedSlot: 'bottom', feedLabel: 'Rose Bowl vs #4 Wake Forest'
            },
            {
                id: 'R1_2', round: 0, order: 2, eventId: '401874298',
                label: 'First Round • Game 3', bowl: 'Campus Site • Miami Gardens, FL',
                defaultDate: '2026-12-20T00:30:00Z',
                top: { team: 'Texas Tech', seed: 10, record: '11-2' },
                bottom: { team: 'Miami', seed: 7, record: '11-2' },
                feedsInto: 'QF_2', feedSlot: 'bottom', feedLabel: 'Fiesta Bowl vs #2 Utah'
            },
            {
                id: 'R1_3', round: 0, order: 3, eventId: '401874296',
                label: 'First Round • Game 4', bowl: 'Campus Site • Knoxville, TN',
                defaultDate: '2026-12-19T17:00:00Z',
                top: { team: 'Iowa', seed: 11, record: '10-2' },
                bottom: { team: 'Tennessee', seed: 6, record: '10-2' },
                feedsInto: 'QF_3', feedSlot: 'bottom', feedLabel: 'Cotton Bowl vs #3 Notre Dame'
            },
            // Round 1: Quarterfinals
            {
                id: 'QF_0', round: 1, order: 0, eventId: '401874342',
                label: 'Quarterfinal • Peach Bowl', bowl: 'Chick-fil-A Peach Bowl',
                defaultDate: '2027-01-01T21:00:00Z',
                top: { team: 'Georgia', seed: 1, record: '12-1', bye: true },
                bottomFrom: 'R1_0', bottomPlaceholder: 'Winner: #8 BYU / #9 Indiana',
                feedsInto: 'SF_0', feedSlot: 'top', feedLabel: 'Orange Bowl Semifinal'
            },
            {
                id: 'QF_1', round: 1, order: 1, eventId: '401874321',
                label: 'Quarterfinal • Rose Bowl', bowl: 'Rose Bowl',
                defaultDate: '2027-01-02T01:00:00Z',
                top: { team: 'Wake Forest', seed: 4, record: '12-1', bye: true },
                bottomFrom: 'R1_1', bottomPlaceholder: 'Winner: #5 Texas / #12 Boise St',
                feedsInto: 'SF_0', feedSlot: 'bottom', feedLabel: 'Orange Bowl Semifinal'
            },
            {
                id: 'QF_2', round: 1, order: 2, eventId: '401874299',
                label: 'Quarterfinal • Fiesta Bowl', bowl: 'Vrbo Fiesta Bowl',
                defaultDate: '2026-12-31T00:30:00Z',
                top: { team: 'Utah', seed: 2, record: '13-0', bye: true },
                bottomFrom: 'R1_2', bottomPlaceholder: 'Winner: #7 Miami / #10 Texas Tech',
                feedsInto: 'SF_1', feedSlot: 'top', feedLabel: 'Sugar Bowl Semifinal'
            },
            {
                id: 'QF_3', round: 1, order: 3, eventId: '401874320',
                label: 'Quarterfinal • Cotton Bowl', bowl: 'Goodyear Cotton Bowl',
                defaultDate: '2027-01-01T17:00:00Z',
                top: { team: 'Notre Dame', seed: 3, record: '11-1', bye: true },
                bottomFrom: 'R1_3', bottomPlaceholder: 'Winner: #6 Tennessee / #11 Iowa',
                feedsInto: 'SF_1', feedSlot: 'bottom', feedLabel: 'Sugar Bowl Semifinal'
            },
            // Round 2: Semifinals
            {
                id: 'SF_0', round: 2, order: 0, eventId: '401874300',
                label: 'Semifinal • Orange Bowl', bowl: 'Capital One Orange Bowl',
                defaultDate: '2027-01-15T00:30:00Z',
                topFrom: 'QF_0', topPlaceholder: 'Peach Bowl Winner',
                bottomFrom: 'QF_1', bottomPlaceholder: 'Rose Bowl Winner',
                feedsInto: 'NCG', feedSlot: 'top', feedLabel: 'National Championship'
            },
            {
                id: 'SF_1', round: 2, order: 1, eventId: '401874301',
                label: 'Semifinal • Sugar Bowl', bowl: 'Allstate Sugar Bowl',
                defaultDate: '2027-01-16T00:30:00Z',
                topFrom: 'QF_2', topPlaceholder: 'Fiesta Bowl Winner',
                bottomFrom: 'QF_3', bottomPlaceholder: 'Cotton Bowl Winner',
                feedsInto: 'NCG', feedSlot: 'bottom', feedLabel: 'National Championship'
            },
            // Round 3: National Championship
            {
                id: 'NCG', round: 3, order: 0, eventId: '401874322',
                label: 'CFP National Championship', bowl: 'National Championship',
                defaultDate: '2027-01-26T00:30:00Z',
                topFrom: 'SF_0', topPlaceholder: 'Orange Bowl Winner',
                bottomFrom: 'SF_1', bottomPlaceholder: 'Sugar Bowl Winner',
                feedsInto: null, feedSlot: null, feedLabel: 'Crowned National Champion'
            }
        ];

        const CFP_BRACKET_ROUND_NAMES = ['First Round', 'Quarterfinals', 'Semifinals', 'Championship'];
        const CFP_TEAM_SEED_DEFAULTS = {
            'Georgia': 1, 'Utah': 2, 'Notre Dame': 3, 'Wake Forest': 4,
            'Texas': 5, 'Tennessee': 6, 'Miami': 7, 'BYU': 8,
            'Indiana': 9, 'Texas Tech': 10, 'Iowa': 11, 'Boise State': 12
        };

        function getCfpNodeById(nodeId) {
            return CFP_BRACKET_NODES.find(n => n.id === nodeId) || null;
        }

        function getCfpTeamSeed(teamName, live) {
            if (!teamName || teamName === 'TBD') return null;
            if (live) {
                if (live.home === teamName && live.homeSeed) return live.homeSeed;
                if (live.away === teamName && live.awaySeed) return live.awaySeed;
            }
            return CFP_TEAM_SEED_DEFAULTS[teamName] || null;
        }

        function getCfpTeamRecordLabel(teamName, fallbackRecord = '') {
            if (!teamName || teamName === 'TBD') return '';
            if (typeof getTeamCurrentRecord === 'function') {
                const rec = getTeamCurrentRecord(teamName, 'CFB');
                if (rec && rec !== '0-0') return rec;
            }
            return fallbackRecord || '';
        }

        const isCfpBracketLocked = () => true;

        function resolveCfpFeederSlot(feederId, placeholder) {
            const feederNode = getCfpNodeById(feederId);
            const feederLive = feederNode ? (cfbPlayoffLiveEvents?.[feederNode.eventId] || null) : null;
            const userPick = cfbBracketPicks?.[feederId] || null;
            const actualWinner = (feederLive && feederLive.isCompleted && feederLive.winner) ? feederLive.winner : null;

            if (userPick) {
                const eliminated = Boolean(actualWinner && actualWinner !== userPick);
                return {
                    team: userPick,
                    seed: getCfpTeamSeed(userPick, feederLive),
                    record: getCfpTeamRecordLabel(userPick),
                    eliminated,
                    actualAlternative: eliminated ? actualWinner : null,
                    placeholder
                };
            }
            return { team: null, seed: null, record: '', placeholder };
        }

        function resolveCfpBracketSlot(slotData, live) {
            if (!slotData) return { team: null, seed: null, record: '', placeholder: 'TBD' };
            const team = slotData.team;
            return {
                team,
                seed: getCfpTeamSeed(team, live) || slotData.seed,
                record: getCfpTeamRecordLabel(team, slotData.record),
                bye: Boolean(slotData.bye),
                eliminated: false
            };
        }

        function resolveCfpNode(node) {
            const live = cfbPlayoffLiveEvents?.[node.eventId] || null;
            const top = node.topFrom
                ? resolveCfpFeederSlot(node.topFrom, node.topPlaceholder)
                : resolveCfpBracketSlot(node.top, live);
            const bottom = node.bottomFrom
                ? resolveCfpFeederSlot(node.bottomFrom, node.bottomPlaceholder)
                : resolveCfpBracketSlot(node.bottom, live);

            const dateObj = live?.dateObj || new Date(node.defaultDate);
            const dateStr = live?.dateStr || dateObj.toLocaleString('en-US', {
                weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York'
            });
            const isFinished = Boolean(live && (live.isCompleted || live.statusState === 'post' || live.winner));
            const isLive = Boolean(live && !isFinished && live.statusState === 'in');
            const isLocked = isCfpBracketLocked() || isFinished || isLive || (dateObj instanceof Date && !isNaN(dateObj) && new Date() >= dateObj);

            const matchScore = (teamName) => {
                if (!live || !teamName || (!isLive && !isFinished)) return null;
                if (live.home === teamName && live.homeScore !== undefined && live.homeScore !== '') return Number(live.homeScore);
                if (live.away === teamName && live.awayScore !== undefined && live.awayScore !== '') return Number(live.awayScore);
                return null;
            };
            top.score = matchScore(top.team);
            bottom.score = matchScore(bottom.team);

            const picked = cfbBracketPicks?.[node.id] || null;
            let pickStatus = null; // 'win' | 'loss' | null
            if (picked && isFinished && live?.winner) {
                pickStatus = picked === live.winner ? 'win' : 'loss';
            }

            return {
                node,
                live,
                top,
                bottom,
                dateObj,
                dateStr,
                isFinished,
                isLive,
                isLocked,
                picked,
                actualWinner: isFinished ? (live?.winner || null) : null,
                pickStatus
            };
        }

        function setLivePlayoffViewMode(mode) {
            livePlayoffViewMode = mode;
            renderLivePlayoffs();
        }

        function setLivePlayoffRound(roundIdx) {
            livePlayoffActiveRound = Math.max(0, Math.min(3, Number(roundIdx) || 0));
            renderLivePlayoffs();
        }

        function pickCfpBracketWinnerEncoded(nodeId, encodedTeam) {
            pickCfpBracketWinner(nodeId, decodeURIComponent(encodedTeam));
        }

        function pickCfpBracketWinner(nodeId, teamName) {
            if (!currentUser) {
                if (typeof openLoginModal === 'function') openLoginModal();
                return;
            }
            if (isCfpBracketLocked()) {
                if (typeof showSaveToast === 'function') showSaveToast('Playoff bracket picks are locked.');
                return;
            }
            const node = getCfpNodeById(nodeId);
            if (!node || !teamName) return;
            const resolved = resolveCfpNode(node);
            if (resolved.isLocked) {
                if (typeof showSaveToast === 'function') showSaveToast('This playoff game has already kicked off.');
                return;
            }

            if (!cfbBracketPicks || typeof cfbBracketPicks !== 'object') cfbBracketPicks = {};
            const previousWinner = cfbBracketPicks[nodeId] || null;
            cfbBracketPicks[nodeId] = teamName;

            if (previousWinner && previousWinner !== teamName) {
                let cursor = node;
                while (cursor && cursor.feedsInto) {
                    const nextNode = getCfpNodeById(cursor.feedsInto);
                    if (!nextNode) break;
                    if (cfbBracketPicks[nextNode.id] === previousWinner) {
                        delete cfbBracketPicks[nextNode.id];
                    }
                    cursor = nextNode;
                }
            }

            localStorage.setItem(`cfbBracketPicks_2026_User_${currentUser}`, JSON.stringify(cfbBracketPicks));
            if (typeof saveBracketPicksImmediately === 'function') saveBracketPicksImmediately(cfbBracketPicks);
            renderLivePlayoffs();
        }

        function autoFillCfpChalk() {
            if (!currentUser) {
                if (typeof openLoginModal === 'function') openLoginModal();
                return;
            }
            if (isCfpBracketLocked()) {
                if (typeof showSaveToast === 'function') showSaveToast('Playoff bracket picks are locked.');
                return;
            }
            if (!cfbBracketPicks || typeof cfbBracketPicks !== 'object') cfbBracketPicks = {};
            CFP_BRACKET_NODES.forEach(node => {
                const resolved = resolveCfpNode(node);
                if (resolved.isLocked) return;
                const a = resolved.top;
                const b = resolved.bottom;
                if (a.team && b.team) {
                    const seedA = a.seed || 99;
                    const seedB = b.seed || 99;
                    cfbBracketPicks[node.id] = seedA <= seedB ? a.team : b.team;
                } else if (a.team) {
                    cfbBracketPicks[node.id] = a.team;
                } else if (b.team) {
                    cfbBracketPicks[node.id] = b.team;
                }
            });
            localStorage.setItem(`cfbBracketPicks_2026_User_${currentUser}`, JSON.stringify(cfbBracketPicks));
            if (typeof saveBracketPicksImmediately === 'function') saveBracketPicksImmediately(cfbBracketPicks);
            renderLivePlayoffs();
        }

        function resetUnlockedCfpBracket() {
            if (!currentUser) {
                if (typeof openLoginModal === 'function') openLoginModal();
                return;
            }
            if (isCfpBracketLocked()) {
                if (typeof showSaveToast === 'function') showSaveToast('Playoff bracket picks are locked.');
                return;
            }
            if (!cfbBracketPicks || typeof cfbBracketPicks !== 'object') cfbBracketPicks = {};
            CFP_BRACKET_NODES.forEach(node => {
                const resolved = resolveCfpNode(node);
                if (!resolved.isLocked) delete cfbBracketPicks[node.id];
            });
            localStorage.setItem(`cfbBracketPicks_2026_User_${currentUser}`, JSON.stringify(cfbBracketPicks));
            if (typeof saveBracketPicksImmediately === 'function') saveBracketPicksImmediately(cfbBracketPicks);
            renderLivePlayoffs();
        }

        function shareCfpBracket() {
            const myName = currentUser || 'Player';
            const lines = [`🏆 ${myName}'s 2026 12-Team CFP Bracket`, '━━━━━━━━━━'];
            CFP_BRACKET_ROUND_NAMES.forEach((rName, rIdx) => {
                const nodes = CFP_BRACKET_NODES.filter(n => n.round === rIdx).map(resolveCfpNode);
                lines.push(`${rName}:`);
                nodes.forEach(res => {
                    const pick = res.picked;
                    const emoji = pick && typeof getTeamMascotEmoji === 'function' ? `${getTeamMascotEmoji(pick)} ` : '';
                    let icon = '⏳';
                    if (res.pickStatus === 'win') icon = '✅';
                    else if (res.pickStatus === 'loss') icon = '❌';
                    else if (res.isLive) icon = '🔴';
                    const matchText = `${res.top.team || 'TBD'} vs ${res.bottom.team || 'TBD'}`;
                    lines.push(pick ? `  ${icon} ${emoji}${pick} (${res.node.bowl.replace(/^Capital One |^Allstate |^Chick-fil-A |^Vrbo |^Goodyear /, '')})` : `  • ${matchText} (Unpicked)`);
                });
            });
            const champ = cfbBracketPicks?.NCG;
            if (champ) {
                const champEmoji = typeof getTeamMascotEmoji === 'function' ? `${getTeamMascotEmoji(champ)} ` : '🏆 ';
                lines.push('━━━━━━━━━━');
                lines.push(`National Champion: ${champEmoji}${champ}`);
            }
            lines.push('Shared via https://cfb-pick--em-d47c6.web.app/?tab=playoffs');
            if (typeof copyOrShareText === 'function') copyOrShareText('2026 CFP Bracket', lines.join('\n'));
        }

        function getCfpBracketConsensus(nodeId) {
            const counts = {};
            const countedUsers = new Set();
            const leaderboard = (typeof cfbLeaderboardData !== 'undefined' && Array.isArray(cfbLeaderboardData)) ? cfbLeaderboardData : [];
            const myPick = cfbBracketPicks?.[nodeId] || null;

            leaderboard.forEach(player => {
                if (!player || !player.username) return;
                countedUsers.add(player.username);
                const pick = (player.username === currentUser)
                    ? myPick
                    : (player.cfpBracketPicks && player.cfpBracketPicks[nodeId]);
                if (pick) {
                    counts[pick] = (counts[pick] || 0) + 1;
                }
            });

            if (currentUser && !countedUsers.has(currentUser) && myPick) {
                counts[myPick] = (counts[myPick] || 0) + 1;
            }

            const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
            if (!total) return { total: 0, entries: [], maxCount: 0 };

            const paletteFallbacks = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#06B6D4'];
            const entries = Object.entries(counts)
                .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
                .map(([team, count], idx) => {
                    const teamColor = cfbColors[team]?.primary || paletteFallbacks[idx % paletteFallbacks.length];
                    return {
                        team,
                        count,
                        pct: Math.round((count / total) * 100),
                        barPct: Number(((count / total) * 100).toFixed(2)),
                        color: teamColor,
                        seed: getCfpTeamSeed(team)
                    };
                });

            return {
                total,
                entries,
                maxCount: entries.length ? entries[0].count : 0
            };
        }

        function renderCfpBracketConsensus(res, compact = false) {
            const { total, entries, maxCount } = getCfpBracketConsensus(res.node.id);
            if (!total) {
                return `
                    <div class="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span class="flex items-center gap-1 uppercase tracking-wider font-extrabold text-slate-400">
                            <i data-lucide="users" class="w-3 h-3 text-purple-400"></i>
                            <span>League Picks</span>
                        </span>
                        <span class="italic text-slate-500">No picks yet</span>
                    </div>`;
            }

            const barSegments = entries.map(e => `
                <div style="width: ${e.barPct}%; background-color: ${e.color};" title="${highlightEscape(e.team)}: ${e.pct}% (${e.count} ${e.count === 1 ? 'pick' : 'picks'})"></div>
            `).join('');

            const maxVisible = compact ? (res.node.id === 'NCG' ? 6 : 4) : entries.length;
            const visibleEntries = entries.slice(0, maxVisible);
            const hiddenEntries = entries.slice(maxVisible);

            const pills = visibleEntries.map(e => {
                const isLeader = e.count === maxCount;
                const isMine = res.picked === e.team;
                const chipClass = isMine
                    ? 'bg-purple-500/20 border-purple-400/60 text-white'
                    : (isLeader ? 'bg-slate-800 border-slate-600 text-slate-100' : 'bg-slate-900/90 border-slate-800 text-slate-300');
                const logoHtml = compact
                    ? `<span class="w-2 h-2 rounded-full shrink-0" style="background-color:${e.color};"></span>`
                    : `${renderTeamLogo(e.team, 'w-3.5 h-3.5')}`;

                return `
                    <span class="inline-flex items-center gap-1 ${compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[11px]'} rounded-lg border font-bold leading-none ${chipClass}" title="${highlightEscape(e.team)}: ${e.pct}% (${e.count})">
                        ${logoHtml}
                        ${e.seed ? `<span class="font-mono text-[9px] text-purple-300">#${e.seed}</span>` : ''}
                        <span class="truncate ${compact ? 'max-w-[68px]' : 'max-w-[115px]'}">${highlightEscape(e.team)}</span>
                        <span class="font-mono font-black ${isLeader ? 'text-[#4DFFBC]' : 'text-slate-300'}">${e.pct}%</span>
                        <span class="font-mono text-[9px] text-slate-400">(${e.count})</span>
                    </span>`;
            }).join('');

            const moreTitle = hiddenEntries.map(e => `${e.team}: ${e.pct}% (${e.count})`).join(', ');
            const morePill = hiddenEntries.length
                ? `<span class="inline-flex items-center px-1.5 py-0.5 rounded-lg border border-slate-700 bg-slate-900 text-[9px] font-bold text-slate-400" title="${highlightEscape(moreTitle)}">+${hiddenEntries.length} more</span>`
                : '';

            return `
                <div class="pt-2 border-t border-slate-800/80 space-y-1.5">
                    <div class="flex items-center justify-between gap-2 text-[10px]">
                        <span class="flex items-center gap-1 uppercase tracking-wider font-extrabold text-slate-400">
                            <i data-lucide="users" class="w-3 h-3 text-purple-400"></i>
                            <span>League Picks</span>
                        </span>
                        <span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-black font-mono text-[9px] uppercase tracking-wider">${total} ${total === 1 ? 'Pick' : 'Picks'}</span>
                    </div>
                    <div class="w-full ${compact ? 'h-1.5' : 'h-2'} rounded-full flex overflow-hidden bg-slate-800 gap-[1px]">
                        ${barSegments}
                    </div>
                    <div class="flex flex-wrap gap-1 pt-0.5">
                        ${pills}
                        ${morePill}
                    </div>
                </div>`;
        }

        function renderCfpBracketTeamRow(res, slot, compact = false) {
            const node = res.node;
            if (!slot || !slot.team) {
                return `
                    <div class="w-full ${compact ? 'min-h-[42px] px-2.5 py-1.5' : 'min-h-[50px] px-3 py-2.5'} rounded-xl border border-dashed border-slate-700/80 bg-slate-950/60 flex items-center justify-between gap-2 text-slate-400">
                        <span class="text-[11px] font-bold italic truncate">${highlightEscape(slot?.placeholder || 'Awaiting Winner')}</span>
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-600 shrink-0">TBD</span>
                    </div>`;
            }

            const team = slot.team;
            const selected = res.picked === team;
            const isEliminated = Boolean(slot.eliminated);
            const isActualWinner = Boolean(res.isFinished && res.actualWinner === team);
            const colors = cfbColors[team] || { primary: '#334155', secondary: '#FFFFFF' };
            const logo = renderTeamLogo(team, compact ? 'w-6 h-6' : 'w-7 h-7 sm:w-8 sm:h-8');

            let stateClass = 'border-slate-700/80 bg-slate-800/85 text-white hover:bg-slate-800';
            let inlineStyle = `border-left: 4px solid ${colors.primary};`;
            if (selected) {
                inlineStyle = `background-color: ${colors.primary}; color: ${colors.secondary}; border-color: rgba(255,255,255,0.22);`;
                if (res.pickStatus === 'win') stateClass = 'pick-glow-green';
                else if (res.pickStatus === 'loss') stateClass = 'pick-glow-red';
                else stateClass = 'pick-glow-purple';
            }

            let rightBadge = '';
            if (selected) {
                if (res.pickStatus === 'win') {
                    rightBadge = `<span class="px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shrink-0">WIN</span>`;
                } else if (res.pickStatus === 'loss') {
                    rightBadge = `<span class="px-1.5 py-0.5 rounded bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider shrink-0">LOST</span>`;
                } else {
                    rightBadge = `<span class="w-5 h-5 rounded-full bg-white text-purple-700 flex items-center justify-center shadow-sm shrink-0"><i data-lucide="check" class="w-3.5 h-3.5 stroke-[3]"></i></span>`;
                }
            } else if (isActualWinner) {
                rightBadge = `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] font-black uppercase shrink-0">ADV</span>`;
            }

            const byeChip = slot.bye && !compact
                ? `<span class="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[9px] font-black uppercase tracking-wider shrink-0">BYE</span>`
                : '';

            const seedText = slot.seed ? `<span class="text-[11px] font-black font-mono ${selected ? 'opacity-85' : 'text-purple-400'} shrink-0">#${slot.seed}</span>` : '';
            const scoreHtml = (slot.score !== null && slot.score !== undefined && !isNaN(slot.score))
                ? `<span class="px-1.5 py-0.5 rounded bg-black/30 font-mono font-black text-xs shrink-0">${slot.score}</span>`
                : '';

            return `
                <button type="button"
                    onclick="pickCfpBracketWinnerEncoded('${node.id}', '${encodeURIComponent(team)}')"
                    ${res.isLocked ? 'disabled' : ''}
                    aria-label="Pick ${highlightEscape(team)} to win ${highlightEscape(node.label)}"
                    class="w-full ${compact ? 'min-h-[44px] px-2.5 py-1.5' : 'min-h-[52px] px-3 py-2'} rounded-xl border text-left flex items-center justify-between gap-2 transition-all duration-150 ${res.isLocked ? 'cursor-not-allowed opacity-90' : 'cursor-pointer active:scale-[0.98]'} ${stateClass}"
                    style="${inlineStyle}">
                    <div class="flex items-center gap-2 min-w-0 flex-1">
                        ${logo}
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-1.5 min-w-0">
                                ${seedText}
                                <span class="font-black ${compact ? 'text-xs' : 'text-sm sm:text-base'} truncate ${isEliminated ? 'line-through opacity-65' : ''}">${highlightEscape(team)}</span>
                                ${byeChip}
                            </div>
                            ${!compact && slot.record ? `<div class="text-[11px] font-semibold ${selected ? 'opacity-85' : 'text-slate-400'} leading-tight">${highlightEscape(slot.record)}${isEliminated && slot.actualAlternative ? ` • Actual: ${highlightEscape(slot.actualAlternative)}` : ''}</div>` : ''}
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        ${scoreHtml}
                        ${rightBadge}
                    </div>
                </button>`;
        }

        function renderCfpBracketCard(res, compact = false) {
            const node = res.node;
            let statusChip = `<span class="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>Open</span>`;
            if (res.isFinished) {
                statusChip = `<span class="text-[10px] font-black uppercase tracking-wider text-slate-400">Final</span>`;
            } else if (res.isLive) {
                statusChip = `<span class="text-[10px] font-black uppercase tracking-wider text-rose-400 flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>Live</span>`;
            } else if (res.isLocked) {
                statusChip = `<span class="text-[10px] font-black uppercase tracking-wider text-rose-400 flex items-center gap-1"><i data-lucide="lock" class="w-3 h-3"></i>Locked</span>`;
            }

            const bothTeamsKnown = Boolean(res.top.team && res.bottom.team);
            const gKey = bothTeamsKnown ? [res.top.team, res.bottom.team].sort().join(' vs ') + ' (CFP)' : '';
            const infoBtn = (!compact && bothTeamsKnown && typeof renderGameInfoBtn === 'function')
                ? renderGameInfoBtn(gKey, false, { size: 'xs' })
                : '';

            const cardHighlight = node.id === 'NCG'
                ? 'border-amber-400/50 bg-gradient-to-b from-slate-900 to-slate-950 ring-1 ring-amber-400/20'
                : 'border-slate-800 bg-slate-900/95';

            return `
                <div class="rounded-2xl border ${cardHighlight} ${compact ? 'p-2.5' : 'p-3.5 sm:p-4'} shadow-md space-y-2">
                    <div class="flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
                        <div class="min-w-0">
                            <div class="text-[10px] font-black uppercase tracking-wider ${node.id === 'NCG' ? 'text-amber-400' : 'text-purple-400'} truncate">${highlightEscape(node.bowl)}</div>
                            <div class="text-[10px] font-semibold text-slate-400 truncate">${highlightEscape(res.dateStr)}</div>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            ${infoBtn}
                            ${statusChip}
                        </div>
                    </div>
                    <div class="space-y-1.5">
                        ${renderCfpBracketTeamRow(res, res.top, compact)}
                        ${renderCfpBracketTeamRow(res, res.bottom, compact)}
                    </div>
                    ${renderCfpBracketConsensus(res, compact)}
                    ${!compact && node.feedLabel ? `<div class="pt-1 flex items-center justify-between text-[10px] font-bold text-slate-400"><span>Winner advances → <span class="text-slate-200">${highlightEscape(node.feedLabel)}</span></span></div>` : ''}
                </div>`;
        }

        function renderCfpChampionCard(championTeam, ncgResolved) {
            const colors = championTeam ? (cfbColors[championTeam] || { primary: '#7C3AED', secondary: '#FFFFFF' }) : { primary: '#1E293B', secondary: '#F8FAFC' };
            const logo = championTeam ? renderTeamLogo(championTeam, 'w-12 h-12') : `<div class="w-12 h-12 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center"><i data-lucide="trophy" class="w-6 h-6 text-amber-400"></i></div>`;
            const seed = championTeam ? getCfpTeamSeed(championTeam, ncgResolved?.live) : null;
            return `
                <div class="rounded-2xl border border-amber-400/40 p-4 shadow-lg flex items-center gap-3.5" style="background: linear-gradient(135deg, ${colors.primary}EE, #0F172A 90%); color: #FFFFFF;">
                    <div class="shrink-0">${logo}</div>
                    <div class="min-w-0 flex-1">
                        <div class="text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1">
                            <i data-lucide="crown" class="w-3.5 h-3.5 text-amber-400"></i>
                            <span>Your 2026 National Champion</span>
                        </div>
                        <div class="text-lg sm:text-xl font-black tracking-tight truncate mt-0.5">
                            ${championTeam ? `${seed ? `#${seed} ` : ''}${highlightEscape(championTeam)}` : 'Select Winners to Crown Champion'}
                        </div>
                    </div>
                </div>`;
        }

        function renderCfpTreeConnectorPair(topActive, bottomActive, outActive, heightClass = 'h-full') {
            return `
                <div class="relative ${heightClass} w-full">
                    <div class="absolute left-0 top-[25%] w-1/2 h-[25%] cfp-fork-top ${topActive ? 'cfp-active-line' : ''}"></div>
                    <div class="absolute left-0 top-[50%] w-1/2 h-[25%] cfp-fork-bottom ${bottomActive ? 'cfp-active-line' : ''}"></div>
                    <div class="absolute right-0 top-[50%] w-1/2 h-0 cfp-stem-right ${outActive ? 'cfp-active-line' : ''}"></div>
                </div>`;
        }

        function renderCfpBracketTreeHTML(resolvedNodes) {
            const byId = Object.fromEntries(resolvedNodes.map(r => [r.node.id, r]));
            const r1Ids = ['R1_0', 'R1_1', 'R1_2', 'R1_3'];
            const qfIds = ['QF_0', 'QF_1', 'QF_2', 'QF_3'];
            const champ = cfbBracketPicks?.NCG || null;

            return `
                <div class="overflow-x-auto cfp-bracket-scroll pb-4 -mx-2.5 px-2.5 sm:mx-0 sm:px-0 scroll-smooth">
                    <div class="min-w-[1000px] bg-slate-950/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
                        <div class="cfp-bracket-grid gap-y-0 text-[11px] font-black uppercase tracking-widest text-slate-400 pb-2 border-b border-slate-800/80">
                            <div class="text-center">First Round</div>
                            <div></div>
                            <div class="text-center">Quarterfinals</div>
                            <div></div>
                            <div class="text-center">Semifinals</div>
                            <div></div>
                            <div class="text-center text-amber-400">Championship</div>
                        </div>
                        <div class="cfp-bracket-grid" style="grid-template-rows: repeat(4, minmax(156px, auto));">
                            ${r1Ids.map((id, idx) => `
                                <div style="grid-column: 1; grid-row: ${idx + 1};" class="flex items-center py-1.5">
                                    <div class="w-full">${renderCfpBracketCard(byId[id], true)}</div>
                                </div>
                                <div style="grid-column: 2; grid-row: ${idx + 1};" class="flex items-center">
                                    <div class="w-full h-0 cfp-stem-right ${byId[id].picked ? 'cfp-active-line' : ''}"></div>
                                </div>
                                <div style="grid-column: 3; grid-row: ${idx + 1};" class="flex items-center py-1.5">
                                    <div class="w-full">${renderCfpBracketCard(byId[qfIds[idx]], true)}</div>
                                </div>
                            `).join('')}

                            <div style="grid-column: 4; grid-row: 1 / span 2;">
                                ${renderCfpTreeConnectorPair(Boolean(byId.QF_0.picked), Boolean(byId.QF_1.picked), Boolean(byId.QF_0.picked || byId.QF_1.picked))}
                            </div>
                            <div style="grid-column: 4; grid-row: 3 / span 2;">
                                ${renderCfpTreeConnectorPair(Boolean(byId.QF_2.picked), Boolean(byId.QF_3.picked), Boolean(byId.QF_2.picked || byId.QF_3.picked))}
                            </div>

                            <div style="grid-column: 5; grid-row: 1 / span 2;" class="flex items-center py-1.5">
                                <div class="w-full">${renderCfpBracketCard(byId.SF_0, true)}</div>
                            </div>
                            <div style="grid-column: 5; grid-row: 3 / span 2;" class="flex items-center py-1.5">
                                <div class="w-full">${renderCfpBracketCard(byId.SF_1, true)}</div>
                            </div>

                            <div style="grid-column: 6; grid-row: 1 / span 4;">
                                ${renderCfpTreeConnectorPair(Boolean(byId.SF_0.picked), Boolean(byId.SF_1.picked), Boolean(byId.NCG.picked))}
                            </div>

                            <div style="grid-column: 7; grid-row: 1 / span 4;" class="flex flex-col justify-center gap-3 py-1.5">
                                ${renderCfpBracketCard(byId.NCG, true)}
                                ${renderCfpChampionCard(champ, byId.NCG)}
                            </div>
                        </div>
                    </div>
                </div>`;
        }

        function renderCfpMobileRoundsHTML(resolvedNodes, activeRound) {
            const roundNodes = resolvedNodes.filter(r => r.node.round === activeRound);
            const roundTabButtons = CFP_BRACKET_ROUND_NAMES.map((name, idx) => {
                const nodesInRound = resolvedNodes.filter(r => r.node.round === idx);
                const doneCount = nodesInRound.filter(r => Boolean(r.picked)).length;
                const allDone = doneCount === nodesInRound.length;
                const active = idx === activeRound;
                return `
                    <button type="button" onclick="setLivePlayoffRound(${idx})"
                        class="min-h-[44px] px-3 py-2 rounded-xl font-black text-xs whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer active:scale-[0.98] shrink-0 border ${active ? 'bg-purple-600 text-white border-purple-500 shadow-sm' : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'}">
                        <span>${highlightEscape(name)}</span>
                        <span class="px-1.5 py-0.5 rounded-md text-[10px] font-mono ${allDone ? 'bg-emerald-400/20 text-emerald-300' : (active ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400')}">${doneCount}/${nodesInRound.length}</span>
                    </button>`;
            }).join('');

            const byId = Object.fromEntries(resolvedNodes.map(r => [r.node.id, r]));
            const sf0 = byId.SF_0?.picked || null;
            const sf1 = byId.SF_1?.picked || null;
            const champ = cfbBracketPicks?.NCG || null;

            const journeyStrip = `
                <div class="bg-slate-900/95 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-400">Title Matchup:</span>
                        <span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 text-xs font-bold text-white">
                            ${sf0 ? `${renderTeamLogo(sf0, 'w-4 h-4')}<span>${highlightEscape(sf0)}</span>` : '<span class="text-slate-500">Orange Bowl</span>'}
                        </span>
                        <span class="text-[10px] font-black text-slate-500">vs</span>
                        <span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 text-xs font-bold text-white">
                            ${sf1 ? `${renderTeamLogo(sf1, 'w-4 h-4')}<span>${highlightEscape(sf1)}</span>` : '<span class="text-slate-500">Sugar Bowl</span>'}
                        </span>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0 pl-2 border-l border-slate-800">
                        <i data-lucide="trophy" class="w-3.5 h-3.5 text-amber-400"></i>
                        <span class="text-xs font-black text-amber-300">${champ ? highlightEscape(champ) : 'No Champ'}</span>
                    </div>
                </div>`;

            const prevBtn = activeRound > 0
                ? `<button type="button" onclick="setLivePlayoffRound(${activeRound - 1})" class="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"><i data-lucide="arrow-left" class="w-4 h-4"></i> ${CFP_BRACKET_ROUND_NAMES[activeRound - 1]}</button>`
                : '<div></div>';
            const nextBtn = activeRound < 3
                ? `<button type="button" onclick="setLivePlayoffRound(${activeRound + 1})" class="min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer active:scale-[0.98] ml-auto">Next: ${CFP_BRACKET_ROUND_NAMES[activeRound + 1]} <i data-lucide="arrow-right" class="w-4 h-4"></i></button>`
                : `<button type="button" onclick="shareCfpBracket()" class="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer active:scale-[0.98] ml-auto"><i data-lucide="share-2" class="w-4 h-4"></i> Share Bracket</button>`;

            return `
                <div class="space-y-3">
                    <div class="overflow-x-auto no-scrollbar -mx-2.5 px-2.5 sm:mx-0 sm:px-0">
                        <div class="flex items-center gap-2 min-w-max pb-1">${roundTabButtons}</div>
                    </div>
                    ${journeyStrip}
                    <div class="space-y-3">
                        ${roundNodes.map(r => renderCfpBracketCard(r, false)).join('')}
                    </div>
                    ${activeRound === 3 ? renderCfpChampionCard(champ, byId.NCG) : ''}
                    <div class="flex items-center justify-between gap-2 pt-2">
                        ${prevBtn}
                        ${nextBtn}
                    </div>
                </div>`;
        }

        function renderLivePlayoffs() {
            const container = document.getElementById('live-playoffs-container');
            if (!container) return;

            if (currentSport === 'NFL') {
                container.innerHTML = `
                    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white shadow-sm space-y-3">
                        <div class="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 class="text-lg sm:text-xl font-black text-white">12-Team CFP Playoff Bracket</h2>
                                <p class="text-xs text-slate-400 mt-0.5">The 12-team CFP bracket runs under College Football mode.</p>
                            </div>
                            <button type="button" onclick="setSport('CFB')" class="min-h-[44px] px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs uppercase tracking-wider cursor-pointer active:scale-[0.98]">Switch to CFB Bracket</button>
                        </div>
                    </div>`;
                renderIcons();
                return;
            }

            const resolvedNodes = CFP_BRACKET_NODES.map(resolveCfpNode);
            if (livePlayoffActiveRound === null) {
                const firstUnpicked = resolvedNodes.find(r => !r.isLocked && !r.picked);
                const firstOpen = resolvedNodes.find(r => !r.isLocked);
                livePlayoffActiveRound = firstUnpicked ? firstUnpicked.node.round : (firstOpen ? firstOpen.node.round : 0);
            }

            const totalPicked = resolvedNodes.filter(r => Boolean(r.picked)).length;
            const finishedPicked = resolvedNodes.filter(r => r.pickStatus !== null);
            const correctCount = finishedPicked.filter(r => r.pickStatus === 'win').length;
            const champ = cfbBracketPicks?.NCG || null;

            const roundsHtml = renderCfpMobileRoundsHTML(resolvedNodes, livePlayoffActiveRound);
            const treeHtml = renderCfpBracketTreeHTML(resolvedNodes);

            let bodyHtml = '';
            if (livePlayoffViewMode === 'rounds') {
                bodyHtml = roundsHtml;
            } else if (livePlayoffViewMode === 'tree') {
                bodyHtml = treeHtml;
            } else {
                bodyHtml = `<div class="md:hidden">${roundsHtml}</div><div class="hidden md:block">${treeHtml}</div>`;
            }

            const effectiveModeRounds = livePlayoffViewMode === 'rounds';
            const effectiveModeTree = livePlayoffViewMode === 'tree';
            const effectiveModeAuto = livePlayoffViewMode === 'auto';

            const bracketLocked = isCfpBracketLocked();
            const actionButtonsHtml = bracketLocked
                ? `<span class="min-h-[44px] px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5"><i data-lucide="lock" class="w-3.5 h-3.5"></i><span>Picks Locked</span></span>`
                : `<button type="button" onclick="autoFillCfpChalk()" class="min-h-[44px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer active:scale-[0.98]" title="Fill open games with higher seeds">Chalk</button>
                   <button type="button" onclick="resetUnlockedCfpBracket()" class="min-h-[44px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer active:scale-[0.98]" title="Clear unlocked picks">Reset</button>`;

            container.innerHTML = `
                <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white shadow-sm space-y-4">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                                    <i data-lucide="trophy" class="w-4 h-4 text-amber-400"></i>
                                </span>
                                <div>
                                    <h2 class="text-lg sm:text-xl font-black tracking-tight text-white">2026 CFP 12-Team Bracket</h2>
                                    <p class="text-xs text-slate-400 font-semibold">${bracketLocked ? 'All playoff bracket picks are locked for the 2026 CFP' : 'Tap any team to advance them through the playoff'}</p>
                                </div>
                            </div>
                        </div>
                        <div class="flex flex-wrap items-center gap-1.5">
                            <div class="inline-flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
                                <button type="button" onclick="setLivePlayoffViewMode('rounds')" class="min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${effectiveModeRounds ? 'bg-purple-600 text-white' : (effectiveModeAuto ? 'bg-purple-600 text-white md:bg-transparent md:text-slate-400' : 'text-slate-400 hover:text-white')}">Rounds</button>
                                <button type="button" onclick="setLivePlayoffViewMode('tree')" class="min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${effectiveModeTree ? 'bg-purple-600 text-white' : (effectiveModeAuto ? 'text-slate-400 hover:text-white md:bg-purple-600 md:text-white' : 'text-slate-400 hover:text-white')}">Full Tree</button>
                            </div>
                            ${actionButtonsHtml}
                            <button type="button" onclick="shareCfpBracket()" class="min-h-[44px] px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-black text-white flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"><i data-lucide="share-2" class="w-3.5 h-3.5"></i><span>Share</span></button>
                        </div>
                    </div>

                    <div class="grid grid-cols-3 gap-2">
                        <div class="bg-slate-950 p-2.5 sm:p-3 rounded-xl border border-slate-800 text-center">
                            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Picked</p>
                            <p class="text-base sm:text-xl font-black font-mono text-purple-400 mt-0.5">${totalPicked} / 11</p>
                        </div>
                        <div class="bg-slate-950 p-2.5 sm:p-3 rounded-xl border border-slate-800 text-center">
                            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Correct</p>
                            <p class="text-base sm:text-xl font-black font-mono text-[#4DFFBC] mt-0.5">${finishedPicked.length ? `${correctCount} / ${finishedPicked.length}` : '0 / 0'}</p>
                        </div>
                        <div class="bg-slate-950 p-2.5 sm:p-3 rounded-xl border border-slate-800 text-center min-w-0">
                            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Champion</p>
                            <p class="text-sm sm:text-base font-black text-amber-300 truncate mt-1">${champ ? highlightEscape(champ) : 'TBD'}</p>
                        </div>
                    </div>
                </div>
                ${bodyHtml}`;
            renderIcons();
        }

