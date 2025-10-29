import React, { useState, useEffect, useCallback } from 'react';

// Types
import { GameState, AllTeams, LeagueTeam, MatchPairing, MatchResult, ModalInfo, NegotiationState, Team, Player, PlayoffBracket } from './types/types';

// Constants
import { ALL_TEAMS_DATA } from './constants/teams';
import { SERIE_A_TEAMS, SERIE_B_TEAMS } from './constants/leagues';

// Logic
import { generateSeasonSchedule, updateTeamStatsPostMatch, getPlayerValue, selectAILineup, getMatchLineupPower, simulateScore, simulatePlayoffs, assignScorers } from './logic/gameLogic';
import { generateMatchCommentary } from './logic/ai';


// Components
import Intro from './components/Intro';
import LeagueSelection from './components/LeagueSelection';
import TeamSelection from './components/TeamSelection';
import Dashboard from './components/Dashboard';
import LineupSelection from './components/LineupSelection';
import MatchdayResults from './components/MatchdayResults';
import SeasonNewspaper from './components/SeasonNewspaper';
import Playoffs from './components/Playoffs';
import FinalStandingsSimulation from './components/FinalStandingsSimulation';
import TransferMarket from './components/TransferMarket';
import Loader from './components/Loader';
import TransferModal from './components/TransferModal';
import NegotiationModal from './components/NegotiationModal';


const App = () => {
  const [gameState, setGameState] = useState<GameState>('intro');
  const [selectedLeague, setSelectedLeague] = useState<'Serie A' | 'Serie B' | null>(null);
  const [userTeamName, setUserTeamName] = useState<string | null>(null);
  const [allTeams, setAllTeams] = useState<AllTeams>({});
  const [budget, setBudget] = useState<number>(0);
  const [serieALeague, setSerieALeague] = useState<LeagueTeam[]>([]);
  const [serieBLeague, setSerieBLeague] = useState<LeagueTeam[]>([]);
  const [serieASchedule, setSerieASchedule] = useState<MatchPairing[][]>([]);
  const [serieBSchedule, setSerieBSchedule] = useState<MatchPairing[][]>([]);
  const [currentMatchdayIndex, setCurrentMatchdayIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Caricamento dati...');
  const [lastMatchdayResults, setLastMatchdayResults] = useState<MatchResult[]>([]);
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);
  const [modalInfo, setModalInfo] = useState<ModalInfo | null>(null);
  const [negotiationState, setNegotiationState] = useState<NegotiationState>(null);
  const [seasonNumber, setSeasonNumber] = useState(1);
  const [promotedTeams, setPromotedTeams] = useState<string[]>([]);
  const [playoffBracket, setPlayoffBracket] = useState<PlayoffBracket | null>(null);
  const [currentSerieATeams, setCurrentSerieATeams] = useState<string[]>(SERIE_A_TEAMS);
  const [currentSerieBTeams, setCurrentSerieBTeams] = useState<string[]>(SERIE_B_TEAMS);

  const userTeam = userTeamName ? allTeams[userTeamName] : null;

  const startNewGame = (teamName: string) => {
    const selectedTeam = ALL_TEAMS_DATA[teamName];
    if (!selectedTeam || !selectedLeague) {
        alert("Squadra o campionato non trovato!");
        return;
    }
    
    setLoadingMessage('Avvio nuova partita...');
    setIsLoading(true);
    
    setCurrentSerieATeams(SERIE_A_TEAMS);
    setCurrentSerieBTeams(SERIE_B_TEAMS);

    const freshTeamData = JSON.parse(JSON.stringify(ALL_TEAMS_DATA));
    setAllTeams(freshTeamData);
    
    setUserTeamName(teamName);
    
    const totalTeamValue = selectedTeam.players.reduce((sum, p) => sum + getPlayerValue(p, teamName), 0);
    const budgetPercentage = selectedLeague === 'Serie A' ? 0.10 : 0.05;
    let initialBudget = Math.floor(totalTeamValue * budgetPercentage);

    if (selectedLeague === 'Serie B') {
        initialBudget = Math.min(initialBudget, 1000000000);
    }
      
    setBudget(initialBudget);

    const createInitialLeague = (teams: string[]) => teams.map(name => ({ name, played: 0, wins: 0, draws: 0, losses: 0, points: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0 }));
    setSerieALeague(createInitialLeague(SERIE_A_TEAMS));
    setSerieBLeague(createInitialLeague(SERIE_B_TEAMS));
    
    setSerieASchedule(generateSeasonSchedule(SERIE_A_TEAMS));
    setSerieBSchedule(generateSeasonSchedule(SERIE_B_TEAMS));

    setCurrentMatchdayIndex(0);
    setSeasonNumber(1);
    setGameState('dashboard');
    setIsLoading(false);
  };

  const updateLeagueTable = (league: LeagueTeam[], results: MatchResult[]): LeagueTeam[] => {
    const newLeague = JSON.parse(JSON.stringify(league));
    results.forEach(res => {
        const homeTeamIndex = newLeague.findIndex((t: LeagueTeam) => t.name === res.home);
        const awayTeamIndex = newLeague.findIndex((t: LeagueTeam) => t.name === res.away);
        if(homeTeamIndex === -1 || awayTeamIndex === -1) return;

        const homeTeam = newLeague[homeTeamIndex];
        const awayTeam = newLeague[awayTeamIndex];

        homeTeam.played++;
        awayTeam.played++;
        
        homeTeam.goalsFor += res.homeScore;
        homeTeam.goalsAgainst += res.awayScore;
        homeTeam.goalDifference = homeTeam.goalsFor - homeTeam.goalsAgainst;

        awayTeam.goalsFor += res.awayScore;
        awayTeam.goalsAgainst += res.homeScore;
        awayTeam.goalDifference = awayTeam.goalsFor - awayTeam.goalsAgainst;

        if (res.homeScore > res.awayScore) {
            homeTeam.wins++; homeTeam.points += 3; awayTeam.losses++;
        } else if (res.homeScore < res.awayScore) {
            homeTeam.losses++; awayTeam.wins++; awayTeam.points += 3;
        } else {
            homeTeam.draws++; homeTeam.points += 1; awayTeam.draws++; awayTeam.points += 1;
        }
    });
    return newLeague;
  };
  
  const playMatchday = useCallback(async () => {
    if (!userTeam || !userTeamName || !selectedLeague) return;
    setLoadingMessage('Simulazione giornata in corso...');
    setIsLoading(true);
    setGameState('matchday_results');

    const updatedTeams = JSON.parse(JSON.stringify(allTeams));
    
    const isUserInSerieA = selectedLeague === 'Serie A';
    const userSchedule = isUserInSerieA ? serieASchedule : serieBSchedule;
    const matchdayFixtures = userSchedule[currentMatchdayIndex];
    const results: MatchResult[] = [];

    let commentaryGenerationArgs: {
        result: MatchResult,
        homeTeam: Team,
        awayTeam: Team,
        homeLineup: string[],
        awayLineup: string[]
    } | null = null;

    for(const fixture of matchdayFixtures) {
        const homeTeam = updatedTeams[fixture.home];
        const awayTeam = updatedTeams[fixture.away];
        
        let homeLineup: string[], awayLineup: string[];
        let result: Omit<MatchResult, 'scorers' | 'commentary'>;

        if (fixture.home === userTeam.name || fixture.away === userTeam.name) {
            const isUserHome = fixture.home === userTeam.name;
            const opponentTeam = isUserHome ? awayTeam : homeTeam;
            const opponentLineup = selectAILineup(opponentTeam);
            
            homeLineup = isUserHome ? selectedPlayers : opponentLineup;
            awayLineup = isUserHome ? opponentLineup : selectedPlayers;
            
            const userLineupPower = getMatchLineupPower(selectedPlayers, userTeam);
            const opponentLineupPower = getMatchLineupPower(opponentLineup, opponentTeam);

            const { homeScore, awayScore } = simulateScore(
                isUserHome ? userLineupPower : opponentLineupPower,
                isUserHome ? opponentLineupPower : userLineupPower
            );
            result = { home: fixture.home, away: fixture.away, homeScore, awayScore };
            
        } else {
            homeLineup = selectAILineup(homeTeam);
            awayLineup = selectAILineup(awayTeam);
            const homePower = getMatchLineupPower(homeLineup, homeTeam);
            const awayPower = getMatchLineupPower(awayLineup, awayTeam);
            const { homeScore, awayScore } = simulateScore(homePower, awayPower);
            result = { home: fixture.home, away: fixture.away, homeScore, awayScore };
        }
        
        const homeScorers = assignScorers(result.homeScore, homeLineup, homeTeam);
        const awayScorers = assignScorers(result.awayScore, awayLineup, awayTeam);
        
        const fullResult: MatchResult = { ...result, scorers: { home: homeScorers, away: awayScorers } };
        results.push(fullResult);
        
        if (fixture.home === userTeam.name || fixture.away === userTeam.name) {
             commentaryGenerationArgs = { result: fullResult, homeTeam, awayTeam, homeLineup, awayLineup };
        }

        updateTeamStatsPostMatch(updatedTeams, fullResult, homeLineup, awayLineup);
    }
    
    setLastMatchdayResults(results);

    const backgroundSchedule = isUserInSerieA ? serieBSchedule : serieASchedule;
    const backgroundResults: MatchResult[] = [];
    if (backgroundSchedule.length > currentMatchdayIndex) {
        const backgroundFixtures = backgroundSchedule[currentMatchdayIndex];
        for(const fixture of backgroundFixtures) {
            const homeTeam = updatedTeams[fixture.home];
            const awayTeam = updatedTeams[fixture.away];
            const homeLineup = selectAILineup(homeTeam);
            const awayLineup = selectAILineup(awayTeam);
            const homePower = getMatchLineupPower(homeLineup, homeTeam);
            const awayPower = getMatchLineupPower(awayLineup, awayTeam);
            const { homeScore, awayScore } = simulateScore(homePower, awayPower);
            const homeScorers = assignScorers(homeScore, homeLineup, homeTeam);
            const awayScorers = assignScorers(awayScore, awayLineup, awayTeam);
            const fullResult: MatchResult = { home: fixture.home, away: fixture.away, homeScore, awayScore, scorers: { home: homeScorers, away: awayScorers } };
            backgroundResults.push(fullResult);
            updateTeamStatsPostMatch(updatedTeams, fullResult, homeLineup, awayLineup);
        }
    }

    if (isUserInSerieA) {
        setSerieALeague(prev => updateLeagueTable(prev, results));
        setSerieBLeague(prev => updateLeagueTable(prev, backgroundResults));
    } else {
        setSerieBLeague(prev => updateLeagueTable(prev, results));
        setSerieALeague(prev => updateLeagueTable(prev, backgroundResults));
    }
    
    setAllTeams(updatedTeams);
    setSelectedPlayers([]);
    setIsLoading(false);

    if (commentaryGenerationArgs) {
        generateMatchCommentary(commentaryGenerationArgs.result, commentaryGenerationArgs.homeTeam, commentaryGenerationArgs.awayTeam, commentaryGenerationArgs.homeLineup, commentaryGenerationArgs.awayLineup)
            .then(commentary => {
                setLastMatchdayResults(prevResults => prevResults.map(r => 
                    r.home === commentaryGenerationArgs!.result.home && r.away === commentaryGenerationArgs!.result.away
                        ? { ...r, commentary }
                        : r
                ));
            });
    }
  }, [userTeam, userTeamName, serieASchedule, serieBSchedule, selectedLeague, currentMatchdayIndex, selectedPlayers, allTeams]);
  
  const handleSimulateFullSeason = (leagueToSimulate: 'Serie A' | 'Serie B' | null) => {
    if (!leagueToSimulate) return;
    setLoadingMessage('Simulazione campionato in corso...');
    setIsLoading(true);
    
    const leagueTeams = leagueToSimulate === 'Serie A' ? SERIE_A_TEAMS : SERIE_B_TEAMS;

    const seasonSchedule = generateSeasonSchedule(leagueTeams);
    let tempAllTeams = leagueTeams.reduce((acc, name) => {
        acc[name] = JSON.parse(JSON.stringify(ALL_TEAMS_DATA[name]));
        return acc;
    }, {} as AllTeams);

    let tempLeague: LeagueTeam[] = leagueTeams.map(name => ({
      name, played: 0, wins: 0, draws: 0, losses: 0, points: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0,
    }));

    for (const matchday of seasonSchedule) {
        for (const fixture of matchday) {
            const homeTeam = tempAllTeams[fixture.home];
            const awayTeam = tempAllTeams[fixture.away];

            const homeLineup = selectAILineup(homeTeam);
            const awayLineup = selectAILineup(awayTeam);

            const homePower = getMatchLineupPower(homeLineup, homeTeam);
            const awayPower = getMatchLineupPower(awayLineup, awayTeam);
            
            const { homeScore, awayScore } = simulateScore(homePower, awayPower);

            const homeScorers = assignScorers(homeScore, homeLineup, homeTeam);
            const awayScorers = assignScorers(awayScore, awayLineup, awayTeam);
            
            const result: MatchResult = { home: fixture.home, away: fixture.away, homeScore, awayScore, scorers: { home: homeScorers, away: awayScorers } };
            
            const homeTeamIdx = tempLeague.findIndex(t => t.name === fixture.home);
            const awayTeamIdx = tempLeague.findIndex(t => t.name === fixture.away);
            
            const homeTeamLeague = tempLeague[homeTeamIdx];
            const awayTeamLeague = tempLeague[awayTeamIdx];

            homeTeamLeague.played++; awayTeamLeague.played++;
            homeTeamLeague.goalsFor += homeScore;
            homeTeamLeague.goalsAgainst += awayScore;
            homeTeamLeague.goalDifference = homeTeamLeague.goalsFor - homeTeamLeague.goalsAgainst;
            awayTeamLeague.goalsFor += awayScore;
            awayTeamLeague.goalsAgainst += homeScore;
            awayTeamLeague.goalDifference = awayTeamLeague.goalsFor - awayTeamLeague.goalsAgainst;


            if (homeScore > awayScore) {
                homeTeamLeague.wins++; homeTeamLeague.points += 3; awayTeamLeague.losses++;
            } else if (homeScore < awayScore) {
                homeTeamLeague.losses++; awayTeamLeague.wins++; awayTeamLeague.points += 3;
            } else {
                homeTeamLeague.draws++; homeTeamLeague.points += 1; awayTeamLeague.draws++; awayTeamLeague.points += 1;
            }

            updateTeamStatsPostMatch(tempAllTeams, result, homeLineup, awayLineup);
        }
    }
    
    const setLeagueForSim = leagueToSimulate === 'Serie A' ? setSerieALeague : setSerieBLeague;
    setLeagueForSim(tempLeague);
    setGameState('final_standings_simulation');
    setIsLoading(false);
  };

    const handleSimulateUntilMatchday = (targetMatchday: number) => {
        if (targetMatchday <= currentMatchdayIndex || targetMatchday > serieASchedule.length) {
            alert("Numero di giornata non valido per la simulazione.");
            return;
        }

        setLoadingMessage(`Simulazione fino alla giornata ${targetMatchday}...`);
        setIsLoading(true);

        setTimeout(() => {
            let tempAllTeams = JSON.parse(JSON.stringify(allTeams));
            let tempSerieALeague = JSON.parse(JSON.stringify(serieALeague));
            let tempSerieBLeague = JSON.parse(JSON.stringify(serieBLeague));

            for (let i = currentMatchdayIndex; i < targetMatchday; i++) {
                const serieAResults: MatchResult[] = [];
                for (const fixture of serieASchedule[i]) {
                    const homeTeam = tempAllTeams[fixture.home];
                    const awayTeam = tempAllTeams[fixture.away];
                    const homeLineup = selectAILineup(homeTeam);
                    const awayLineup = selectAILineup(awayTeam);
                    const homePower = getMatchLineupPower(homeLineup, homeTeam);
                    const awayPower = getMatchLineupPower(awayLineup, awayTeam);
                    const { homeScore, awayScore } = simulateScore(homePower, awayPower);
                    const homeScorers = assignScorers(homeScore, homeLineup, homeTeam);
                    const awayScorers = assignScorers(awayScore, awayLineup, awayTeam);
                    const fullResult: MatchResult = { home: fixture.home, away: fixture.away, homeScore, awayScore, scorers: { home: homeScorers, away: awayScorers } };
                    serieAResults.push(fullResult);
                    updateTeamStatsPostMatch(tempAllTeams, fullResult, homeLineup, awayLineup);
                }
                tempSerieALeague = updateLeagueTable(tempSerieALeague, serieAResults);

                const serieBResults: MatchResult[] = [];
                for (const fixture of serieBSchedule[i]) {
                    const homeTeam = tempAllTeams[fixture.home];
                    const awayTeam = tempAllTeams[fixture.away];
                    const homeLineup = selectAILineup(homeTeam);
                    const awayLineup = selectAILineup(awayTeam);
                    const homePower = getMatchLineupPower(homeLineup, homeTeam);
                    const awayPower = getMatchLineupPower(awayLineup, awayTeam);
                    const { homeScore, awayScore } = simulateScore(homePower, awayPower);
                    const homeScorers = assignScorers(homeScore, homeLineup, homeTeam);
                    const awayScorers = assignScorers(awayScore, awayLineup, awayTeam);
                    const fullResult: MatchResult = { home: fixture.home, away: fixture.away, homeScore, awayScore, scorers: { home: homeScorers, away: awayScorers } };
                    serieBResults.push(fullResult);
                    updateTeamStatsPostMatch(tempAllTeams, fullResult, homeLineup, awayLineup);
                }
                tempSerieBLeague = updateLeagueTable(tempSerieBLeague, serieBResults);
            }

            setAllTeams(tempAllTeams);
            setSerieALeague(tempSerieALeague);
            setSerieBLeague(tempSerieBLeague);
            setCurrentMatchdayIndex(targetMatchday);
            setIsLoading(false);
        }, 100);
    };

  const advanceToNextMatchday = () => {
    const userSchedule = selectedLeague === 'Serie A' ? serieASchedule : serieBSchedule;
    if (currentMatchdayIndex < userSchedule.length - 1) {
        setCurrentMatchdayIndex(currentMatchdayIndex + 1);
        setGameState('dashboard');
    } else {
        handleEndOfSeason();
    }
  };

  const handleEndOfSeason = () => {
      const sortedB = [...serieBLeague].sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || (a.name > b.name ? 1 : -1));
      const promotedDirectly = sortedB.slice(0, 2).map(t => t.name);

      const thirdPlace = sortedB[2];
      const fourthPlace = sortedB[3];
      const pointDifference = thirdPlace.points - fourthPlace.points;
      
      if (pointDifference >= 14) {
          setPromotedTeams([...promotedDirectly, thirdPlace.name]);
          setGameState('season_newspaper');
      } else {
          const playoffTeams = sortedB.slice(2, 8);
          const bracket = simulatePlayoffs(playoffTeams, allTeams);
          setPlayoffBracket(bracket);
          setPromotedTeams([...promotedDirectly, bracket.winner]);
          setGameState('playoffs');
      }
  };
  
  const startNewSeason = () => {
      const sortedA = [...serieALeague].sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor);
      const relegatedTeams = sortedA.slice(-3).map(t => t.name);
      
      if (userTeamName && promotedTeams.includes(userTeamName)) {
          setSelectedLeague('Serie A');
      } else if (userTeamName && relegatedTeams.includes(userTeamName)) {
          setSelectedLeague('Serie B');
      }

      const nextSeasonSerieA = currentSerieATeams.filter(t => !relegatedTeams.includes(t)).concat(promotedTeams);
      const nextSeasonSerieB = currentSerieBTeams.filter(t => !promotedTeams.includes(t)).concat(relegatedTeams);

      setCurrentSerieATeams(nextSeasonSerieA);
      setCurrentSerieBTeams(nextSeasonSerieB);
      
      const createInitialLeague = (teams: string[]) => teams.map(name => ({ name, played: 0, wins: 0, draws: 0, losses: 0, points: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0 }));

      setSerieALeague(createInitialLeague(nextSeasonSerieA));
      setSerieBLeague(createInitialLeague(nextSeasonSerieB));
      
      setSerieASchedule(generateSeasonSchedule(nextSeasonSerieA));
      setSerieBSchedule(generateSeasonSchedule(nextSeasonSerieB));
      
      setCurrentMatchdayIndex(0);
      setSeasonNumber(prev => prev + 1);
      setPlayoffBracket(null);
      setPromotedTeams([]);
      setGameState('dashboard');
  }

  const executeTransfer = (player: Player, action: 'buy' | 'sell', fromTeamName: string | undefined, toTeamName: string | undefined, price: number, userTeamName: string) => {
    if (action === 'buy') {
        if (!fromTeamName) return;
        setAllTeams(prev => {
            const newAllTeams = JSON.parse(JSON.stringify(prev));
            newAllTeams[fromTeamName].players = newAllTeams[fromTeamName].players.filter((p: Player) => p.name !== player.name);
            newAllTeams[userTeamName].players.push(player);
            return newAllTeams;
        });
        setBudget(prev => prev - price);
    } else { // sell
        if (!toTeamName) return;
        setAllTeams(prev => {
            const newAllTeams = JSON.parse(JSON.stringify(prev));
            newAllTeams[userTeamName].players = newAllTeams[userTeamName].players.filter((p: Player) => p.name !== player.name);
            newAllTeams[toTeamName].players.push(player);
            return newAllTeams;
        });
        setBudget(prev => prev + price);
    }
  };

  const handleInitiateTransfer = () => {
      if (!modalInfo || !userTeamName) return;
      const { player, action, fromTeamName } = modalInfo;
      let buyerTeamName: string | undefined = undefined;

      if (action === 'sell') {
          const possibleBuyers = [...SERIE_A_TEAMS, ...SERIE_B_TEAMS].filter(name => name !== userTeamName && name !== fromTeamName);
          buyerTeamName = possibleBuyers[Math.floor(Math.random() * possibleBuyers.length)];
      }

      setNegotiationState({
          status: 'pending',
          player,
          action,
          fromTeamName,
          buyerTeamName,
          originalValue: getPlayerValue(player, fromTeamName),
          message: action === 'buy' ? 'Proposta di acquisto in corso...' : 'Proposta di vendita in corso...',
      });
      setModalInfo(null);
  };

  const handleCounterOfferResponse = (accept: boolean) => {
    if (!negotiationState || negotiationState.status !== 'counter_offer' || !userTeamName) return;
    const { player, action, fromTeamName, buyerTeamName, counterValue } = negotiationState;

    if (accept) {
        if (action === 'buy') {
            if (budget >= counterValue!) {
                executeTransfer(player, 'buy', fromTeamName, undefined, counterValue!, userTeamName);
                setNegotiationState(prev => ({ ...prev!, status: 'resolved', message: `Controfferta accettata! Hai acquistato ${player.name}.` }));
            } else {
                setNegotiationState(prev => ({ ...prev!, status: 'resolved', message: `Fondi insufficienti per accettare la controfferta.` }));
            }
        } else { 
            executeTransfer(player, 'sell', undefined, buyerTeamName, counterValue!, userTeamName);
            setNegotiationState(prev => ({ ...prev!, status: 'resolved', message: `Controfferta accettata! Hai venduto ${player.name} a ${buyerTeamName} per il prezzo ribassato.` }));
        }
    } else {
        setNegotiationState(prev => ({ ...prev!, status: 'resolved', message: `Controfferta rifiutata. La trattativa per ${player.name} è terminata.` }));
    }
  };

  const handleAttemptPurchase = (player: Player & { teamName: string }) => {
    const playerValue = getPlayerValue(player, player.teamName);
    if (budget < playerValue) {
        alert("Il budget non è sufficiente per coprire le spese dell'acquisto.");
    } else {
        setModalInfo({ player, action: 'buy', fromTeamName: player.teamName });
    }
  };

  useEffect(() => {
    if (negotiationState?.status === 'pending') {
        const timer = setTimeout(() => {
            if (!userTeamName) return;
            const { player, action, originalValue, fromTeamName, buyerTeamName } = negotiationState;
            const rand = Math.random();

            if (action === 'sell') {
                if (rand > 0.4) { // 60% chance of acceptance
                    executeTransfer(player, 'sell', undefined, buyerTeamName, originalValue, userTeamName);
                    setNegotiationState(prev => ({ ...prev!, status: 'resolved', message: `Affare concluso! ${player.name} è stato venduto a ${buyerTeamName}.` }));
                } else { // 40% chance of counter offer
                    const counterValue = Math.round(originalValue * 0.80);
                    setNegotiationState(prev => ({
                        ...prev!,
                        status: 'counter_offer',
                        counterValue,
                        message: `${buyerTeamName} rifiuta l'offerta ma propone di acquistare ${player.name} per ${counterValue.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })}. Accetti?`
                    }));
                }
            } else { // buy
                if (rand > 0.4) { // 60% chance of acceptance
                    executeTransfer(player, 'buy', fromTeamName, undefined, originalValue, userTeamName);
                    setNegotiationState(prev => ({ ...prev!, status: 'resolved', message: `Affare concluso! Hai acquistato ${player.name} da ${fromTeamName}.` }));
                } else { // 40% chance of counter offer
                    const counterValue = Math.round(originalValue * 1.20);
                    setNegotiationState(prev => ({
                        ...prev!,
                        status: 'counter_offer',
                        counterValue,
                        message: `${fromTeamName} rifiuta l'offerta ma propone una controfferta per ${counterValue.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })}. Accetti?`
                    }));
                }
            }
        }, 2000);
        return () => clearTimeout(timer);
    }
  }, [negotiationState, userTeamName, budget]);

  const renderContent = () => {
    if (isLoading) {
      return <Loader message={loadingMessage} />;
    }
    
    const currentSchedule = selectedLeague === 'Serie A' ? serieASchedule : serieBSchedule;
    const currentLeague = selectedLeague === 'Serie A' ? serieALeague : serieBLeague;

    switch (gameState) {
      case 'intro':
        return <Intro onStart={() => setGameState('league_selection')} />;
      case 'league_selection':
        return <LeagueSelection onSelectLeague={(league) => {
            setSelectedLeague(league);
            setGameState('team_selection');
        }} />;
      case 'team_selection':
        return <TeamSelection 
            selectedLeague={selectedLeague!}
            onStartGame={startNewGame}
            onSimulateSeason={handleSimulateFullSeason}
            onBack={() => {
                setGameState('league_selection');
                setSelectedLeague(null);
            }}
        />
      case 'dashboard':
        return <Dashboard 
            userTeam={userTeam!}
            budget={budget}
            currentMatchdayIndex={currentMatchdayIndex}
            schedule={currentSchedule}
            league={currentLeague}
            onNavigate={(state) => setGameState(state)}
            onSimulateUntil={handleSimulateUntilMatchday}
            seasonNumber={seasonNumber}
            selectedLeague={selectedLeague!}
        />;
      case 'lineup_selection':
          const handlePlayerToggle = (playerName: string) => {
              setSelectedPlayers(prev =>
                  prev.includes(playerName)
                      ? prev.filter(name => name !== playerName)
                      : [...prev, playerName]
              );
          };
        return <LineupSelection
            userTeam={userTeam!}
            schedule={currentSchedule}
            currentMatchdayIndex={currentMatchdayIndex}
            selectedPlayers={selectedPlayers}
            onPlayerToggle={handlePlayerToggle}
            onConfirm={playMatchday}
            onCancel={() => {
                setSelectedPlayers([]);
                setGameState('dashboard');
            }}
        />;
      case 'matchday_results':
        return <MatchdayResults
            userTeam={userTeam!}
            league={currentLeague}
            lastMatchdayResults={lastMatchdayResults}
            currentMatchdayIndex={currentMatchdayIndex}
            schedule={currentSchedule}
            onAdvance={advanceToNextMatchday}
            selectedLeague={selectedLeague!}
         />;
      case 'playoffs':
        return <Playoffs 
            bracket={playoffBracket!} 
            onContinue={() => setGameState('season_newspaper')}
        />;
      case 'season_newspaper':
        return <SeasonNewspaper 
            serieALeague={serieALeague}
            promotedTeams={promotedTeams}
            onNextSeason={startNewSeason}
            seasonNumber={seasonNumber}
        />;
      case 'final_standings_simulation':
        return <FinalStandingsSimulation league={selectedLeague === 'Serie A' ? serieALeague : serieBLeague} onBack={() => {
            setSerieALeague([]);
            setSerieBLeague([]);
            setSelectedLeague(null);
            setGameState('league_selection');
        }} />;
      case 'transfer_market':
        return <TransferMarket
            userTeam={userTeam!}
            allTeams={allTeams}
            budget={budget}
            onAttemptPurchase={handleAttemptPurchase}
            onInitiateSell={(player) => setModalInfo({ player, action: 'sell', fromTeamName: userTeamName! })}
            onClose={() => setGameState('dashboard')}
         />;
      default:
        return <TeamSelection 
            selectedLeague={selectedLeague!}
            onStartGame={startNewGame}
            onSimulateSeason={handleSimulateFullSeason}
            onBack={() => {
                setGameState('league_selection');
                setSelectedLeague(null);
            }}
        />
    }
  };

  return (
    <div>
        {renderContent()}
        <TransferModal 
            modalInfo={modalInfo}
            onClose={() => setModalInfo(null)}
            onConfirm={handleInitiateTransfer}
        />
        <NegotiationModal
            negotiationState={negotiationState}
            budget={budget}
            onCounterResponse={handleCounterOfferResponse}
            onClose={() => setNegotiationState(null)}
        />
    </div>
  );
};

export default App;