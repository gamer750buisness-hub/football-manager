import { Player, Team, MatchPairing, AllTeams, MatchResult, LeagueTeam, PlayoffBracket } from '../types/types';
import { SERIE_A_TEAMS } from '../constants/leagues';

export const getEffectivePower = (player: Player): number => (player.power / 100) * player.forma;

export const getPlayerValue = (player: Player, teamName?: string): number => {
    const isSerieA = teamName && SERIE_A_TEAMS.includes(teamName);
    const multiplier = isSerieA ? 3000 : 1500;
    return player.power * multiplier;
};

export const selectAILineup = (team: Team): string[] => {
    if (!team || !team.players || team.players.length === 0) {
        return [];
    }
    const playersWithEffectivePower = team.players.map(p => ({
        ...p,
        effectivePower: getEffectivePower(p)
    }));

    const goalkeepers = playersWithEffectivePower.filter(p => p.position.includes('Portiere')).sort((a, b) => b.effectivePower - a.effectivePower);
    const outfieldPlayers = playersWithEffectivePower.filter(p => !p.position.includes('Portiere')).sort((a, b) => b.effectivePower - a.effectivePower);
    
    const bestGoalkeeper = goalkeepers.slice(0, 1);
    const bestOutfielders = outfieldPlayers.slice(0, 10);
    
    return [...bestGoalkeeper, ...bestOutfielders].map(p => p.name);
};

export const getMatchLineupPower = (lineupPlayerNames: string[], team: Team): number => {
    const lineupPlayers = team.players.filter(p => lineupPlayerNames.includes(p.name));
    if (lineupPlayers.length === 0) return 0;

    const totalPerformancePower = lineupPlayers.reduce((sum, p) => {
        const effectivePower = getEffectivePower(p);
        const rand = Math.random();
        let modifier = 1.0;
        if (rand < 0.25) { // 25% chance for -10%
            modifier = 0.9;
        } else if (rand > 0.75) { // 25% chance for +10%
            modifier = 1.1;
        }
        return sum + (effectivePower * modifier);
    }, 0);

    return totalPerformancePower / lineupPlayers.length;
};

export const generateSeasonSchedule = (teamNames: string[]): MatchPairing[][] => {
    let teams = [...teamNames];
    if (teams.length % 2 !== 0) {
        teams.push('BYE'); // Add a dummy team for odd numbers
    }

    const firstLeg: MatchPairing[][] = [];
    const numMatchdays = teams.length - 1;

    for (let day = 0; day < numMatchdays; day++) {
        const matchday: MatchPairing[] = [];
        for (let i = 0; i < teams.length / 2; i++) {
            const home = teams[i];
            const away = teams[teams.length - 1 - i];
            if (home !== 'BYE' && away !== 'BYE') {
                if ((day + i) % 2 === 0) {
                     matchday.push({ home, away });
                } else {
                     matchday.push({ home: away, away: home });
                }
            }
        }
        firstLeg.push(matchday);
        const lastTeam = teams.pop();
        if(lastTeam) teams.splice(1, 0, lastTeam);
    }
    
    const secondLeg = firstLeg.map(matchday => 
        matchday.map(({ home, away }) => ({ home: away, away: home }))
    );

    return [...firstLeg, ...secondLeg];
}

export const assignScorers = (score: number, lineup: string[], team: Team): { name: string, minute: number }[] => {
    const scorers: { name: string, minute: number }[] = [];
    if (score === 0) return scorers;

    const lineupPlayers = team.players.filter(p => lineup.includes(p.name));
    
    const defenders = lineupPlayers.filter(p => p.position === 'Difensore');
    const midfielders = lineupPlayers.filter(p => p.position === 'Centrocampista');
    const attackers = lineupPlayers.filter(p => 
        p.position === 'Attaccante'
    );

    for (let i = 0; i < score; i++) {
        const rand = Math.random();
        let scorerPool: Player[] = [];

        if (rand < 0.4 && attackers.length > 0) {
            scorerPool = attackers;
        } else if (rand < 0.8 && midfielders.length > 0) {
            scorerPool = midfielders;
        } else if (defenders.length > 0) {
            scorerPool = defenders;
        } else { 
            scorerPool = [...attackers, ...midfielders, ...defenders];
        }

        if (scorerPool.length > 0) {
            const scorer = scorerPool[Math.floor(Math.random() * scorerPool.length)];
            const minute = Math.floor(Math.random() * 90) + 1;
            scorers.push({ name: scorer.name, minute });
        }
    }
    
    return scorers.sort((a, b) => a.minute - b.minute);
};


export const updateTeamStatsPostMatch = (
    updatedTeams: AllTeams,
    result: MatchResult,
    homeLineup: string[],
    awayLineup: string[]
) => {
    const homeTeam = updatedTeams[result.home];
    const awayTeam = updatedTeams[result.away];
    const homeWon = result.homeScore > result.awayScore;
    const awayWon = result.awayScore > result.homeScore;

    const calculateValueChange = (team: Team, lineup: string[], won: boolean, lost: boolean, scorers: { [key: string]: number }) => {
        team.players.forEach(player => {
            if (lineup.includes(player.name)) {
                let totalPercentageChange = 0;

                if (won) totalPercentageChange += 0.01;
                else if (lost) totalPercentageChange -= 0.02;

                if (scorers[player.name]) {
                    totalPercentageChange += 0.02 * scorers[player.name];
                }
                
                if (lost && totalPercentageChange > 0) {
                    totalPercentageChange = 0;
                }
                
                player.power = Math.round(player.power * (1 + totalPercentageChange));
            }
        });
    };

    const homeScorerCounts = result.scorers.home.reduce((acc, scorer) => ({ ...acc, [scorer.name]: (acc[scorer.name] || 0) + 1 }), {} as { [key: string]: number });
    const awayScorerCounts = result.scorers.away.reduce((acc, scorer) => ({ ...acc, [scorer.name]: (acc[scorer.name] || 0) + 1 }), {} as { [key: string]: number });

    calculateValueChange(homeTeam, homeLineup, homeWon, awayWon, homeScorerCounts);
    calculateValueChange(awayTeam, awayLineup, awayWon, homeWon, awayScorerCounts);

    Object.keys(homeScorerCounts).forEach(playerName => {
        const player = homeTeam.players.find(p => p.name === playerName);
        if (player) player.goals += homeScorerCounts[playerName];
    });
    Object.keys(awayScorerCounts).forEach(playerName => {
        const player = awayTeam.players.find(p => p.name === playerName);
        if (player) player.goals += awayScorerCounts[playerName];
    });

    const homeGoalkeeper = homeTeam.players.find(p => homeLineup.includes(p.name) && p.position.includes('Portiere'));
    if (homeGoalkeeper) {
        homeGoalkeeper.goalsConceded += result.awayScore;
    }
    const awayGoalkeeper = awayTeam.players.find(p => awayLineup.includes(p.name) && p.position.includes('Portiere'));
    if (awayGoalkeeper) {
        awayGoalkeeper.goalsConceded += result.homeScore;
    }

    [homeTeam, awayTeam].forEach((team, index) => {
        const lineup = index === 0 ? homeLineup : awayLineup;
        team.players.forEach(player => {
            if (lineup.includes(player.name)) {
                player.forma = Math.max(10, player.forma - 10);
            } else {
                player.forma = Math.min(100, player.forma + 10);
            }
        });
    });
};

export const simulateScore = (homePower: number, awayPower: number) => {
      const powerDiff = homePower - awayPower;
      const goalAdvantage = powerDiff / 40;

      const homeScore = Math.max(0, Math.floor(Math.random() * 2.5 + (goalAdvantage > 0 ? goalAdvantage : 0)));
      const awayScore = Math.max(0, Math.floor(Math.random() * 2.5 - (goalAdvantage < 0 ? goalAdvantage : 0)));
      return { homeScore, awayScore };
};

export const simulatePlayoffs = (playoffTeams: LeagueTeam[], allTeams: AllTeams): PlayoffBracket => {
    const getTeamPower = (team: LeagueTeam) => {
        const teamData = allTeams[team.name];
        if (!teamData) return 0;
        const lineup = selectAILineup(teamData);
        return getMatchLineupPower(lineup, teamData);
    };

    const simulatePlayoffMatch = (teamA: LeagueTeam, teamB: LeagueTeam) => {
        const powerA = getTeamPower(teamA);
        const powerB = getTeamPower(teamB);
        let { homeScore, awayScore } = simulateScore(powerA, powerB);

        if (homeScore === awayScore) {
            // Higher seed (lower index in original `playoffTeams` array) wins on a draw
            const seedA = playoffTeams.findIndex(t => t.name === teamA.name);
            const seedB = playoffTeams.findIndex(t => t.name === teamB.name);
            if (seedA < seedB) homeScore++; else awayScore++;
        }
        return { homeScore, awayScore, winner: homeScore > awayScore ? teamA.name : teamB.name };
    };

    // Preliminary Round: 5th vs 8th, 6th vs 7th
    const team5 = playoffTeams[2];
    const team8 = playoffTeams[5];
    const match5v8Result = simulatePlayoffMatch(team5, team8);
    const winner5v8 = match5v8Result.winner === team5.name ? team5 : team8;

    const team6 = playoffTeams[3];
    const team7 = playoffTeams[4];
    const match6v7Result = simulatePlayoffMatch(team6, team7);
    const winner6v7 = match6v7Result.winner === team6.name ? team6 : team7;

    const preliminary = [
        { home: team5, away: team8, ...match5v8Result },
        { home: team6, away: team7, ...match6v7Result }
    ];

    // Semi-Finals: 3rd vs winner(6v7), 4th vs winner(5v8)
    const team3 = playoffTeams[0];
    const match3vWinner = simulatePlayoffMatch(team3, winner6v7);
    const winnerSemi1 = match3vWinner.winner === team3.name ? team3 : winner6v7;

    const team4 = playoffTeams[1];
    const match4vWinner = simulatePlayoffMatch(team4, winner5v8);
    const winnerSemi2 = match4vWinner.winner === team4.name ? team4 : winner5v8;

    const semiFinals = [
        { home: team3, away: winner6v7, ...match3vWinner },
        { home: team4, away: winner5v8, ...match4vWinner }
    ];

    // Final
    const finalMatchResult = simulatePlayoffMatch(winnerSemi1, winnerSemi2);
    const playoffWinner = finalMatchResult.winner;

    const final = { home: winnerSemi1, away: winnerSemi2, ...finalMatchResult };
    
    return {
        preliminary,
        semiFinals,
        final,
        winner: playoffWinner,
    };
};