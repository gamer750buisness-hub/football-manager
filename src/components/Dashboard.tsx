import React, { useState, useEffect } from 'react';
import { styles } from '../styles/styles';
import { Team, LeagueTeam, MatchPairing } from '../types/types';

interface DashboardProps {
    userTeam: Team;
    budget: number;
    currentMatchdayIndex: number;
    schedule: MatchPairing[][];
    league: LeagueTeam[];
    onNavigate: (gameState: 'lineup_selection' | 'transfer_market') => void;
    onSimulateUntil: (matchday: number) => void;
    seasonNumber: number;
    selectedLeague: 'Serie A' | 'Serie B';
}

const Dashboard: React.FC<DashboardProps> = ({ userTeam, budget, currentMatchdayIndex, schedule, league, onNavigate, onSimulateUntil, seasonNumber, selectedLeague }) => {
    const sortedLeague = [...league].sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || (a.name > b.name ? 1 : -1));
    const nextMatch = schedule[currentMatchdayIndex]?.find(m => m.home === userTeam.name || m.away === userTeam.name);
    const opponentName = nextMatch?.home === userTeam.name ? nextMatch?.away : nextMatch?.home;
    const isSeasonOver = currentMatchdayIndex >= schedule.length;
    
    const [simulateToMatchday, setSimulateToMatchday] = useState(currentMatchdayIndex + 2);

    useEffect(() => {
        const newDefault = currentMatchdayIndex + 2;
        if (simulateToMatchday < newDefault) {
            setSimulateToMatchday(newDefault);
        }
    }, [currentMatchdayIndex, simulateToMatchday]);
    
    const handleSimulationSubmit = () => {
        const clampedValue = Math.max(currentMatchdayIndex + 2, Math.min(schedule.length, simulateToMatchday));
        onSimulateUntil(clampedValue);
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                 <div style={styles.seasonIndicator}>Stagione {seasonNumber}</div>
                <h1 style={{ ...styles.title, fontSize: '2rem' }}>{userTeam.name} (Budget: {budget.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })})</h1>
                <p style={{ color: 'var(--text-secondary-color)', margin: '0.5rem 0 0' }}>Dashboard Stagione - Giornata {currentMatchdayIndex + 1} / {schedule.length}</p>
            </div>

            <div style={styles.card}>
                <h3>Prossima Partita</h3>
                <p>vs. <strong>{opponentName || 'Fine Campionato'}</strong></p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem' }}>
                    <button
                        style={{ ...styles.button, margin: 0, ...(!opponentName ? styles.buttonDisabled : {}) }}
                        onClick={() => onNavigate('lineup_selection')}
                        disabled={!opponentName}
                    >
                        Seleziona Formazione
                    </button>
                    <button
                        style={{ ...styles.button, margin: 0, backgroundColor: '#ff9800' }}
                        onClick={() => onNavigate('transfer_market')}
                    >
                        Mercato
                    </button>
                </div>
            </div>
            
             <div style={styles.card}>
                <h3>Simulazione Rapida</h3>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', padding: '0.5rem 0' }}>
                    <label htmlFor="simulate-day-input" style={{color: 'var(--text-secondary-color)'}}>Simula fino alla giornata:</label>
                    <input
                        id="simulate-day-input"
                        type="number"
                        value={simulateToMatchday}
                        onChange={(e) => setSimulateToMatchday(Number(e.target.value))}
                        min={currentMatchdayIndex + 2}
                        max={schedule.length}
                        style={styles.simulationInput}
                        disabled={isSeasonOver}
                    />
                    <button
                        style={{ ...styles.button, margin: 0, backgroundColor: '#3498db', ...(isSeasonOver ? styles.buttonDisabled : {}) }}
                        onClick={handleSimulationSubmit}
                        disabled={isSeasonOver}
                    >
                        Avvia
                    </button>
                </div>
            </div>

            <div style={styles.card}>
                <h3>Classifica</h3>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Pos</th>
                            <th style={styles.th}>Squadra</th>
                            <th style={styles.th}>G</th>
                            <th style={styles.th}>V</th>
                            <th style={styles.th}>P</th>
                            <th style={styles.th}>S</th>
                            <th style={styles.th}>GF</th>
                            <th style={styles.th}>GS</th>
                            <th style={styles.th}>DR</th>
                            <th style={styles.th}>Pt</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedLeague.map((team, index) => {
                             let rowStyle: React.CSSProperties = {};
                             if (selectedLeague === 'Serie A') {
                                 if (index >= sortedLeague.length - 3) {
                                     rowStyle = styles.relegationRow;
                                 }
                             } else if (selectedLeague === 'Serie B') {
                                 if (index < 2) {
                                     rowStyle = styles.promotionRow;
                                 } else if (index >= 2 && index < 8) {
                                     rowStyle = styles.playoffRow;
                                 }
                             }
 
                             const teamNameStyle: React.CSSProperties = team.name === userTeam.name
                                 ? { fontWeight: 'bold', color: 'var(--primary-color)' }
                                 : {};
 
                             return (
                                 <tr key={team.name} style={rowStyle}>
                                     <td style={styles.td}>{index + 1}</td>
                                     <td style={{...styles.td, ...teamNameStyle}}>{team.name}</td>
                                     <td style={styles.td}>{team.played}</td>
                                     <td style={styles.td}>{team.wins}</td>
                                     <td style={styles.td}>{team.draws}</td>
                                     <td style={styles.td}>{team.losses}</td>
                                     <td style={styles.td}>{team.goalsFor}</td>
                                     <td style={styles.td}>{team.goalsAgainst}</td>
                                     <td style={styles.td}>{team.goalDifference}</td>
                                     <td style={styles.td}>{team.points}</td>
                                 </tr>
                             );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Dashboard;