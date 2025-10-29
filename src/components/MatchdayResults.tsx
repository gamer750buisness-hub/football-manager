import React from 'react';
import { styles } from '../styles/styles';
import { Team, LeagueTeam, MatchResult, MatchPairing } from '../types/types';

interface MatchdayResultsProps {
    userTeam: Team;
    league: LeagueTeam[];
    lastMatchdayResults: MatchResult[];
    currentMatchdayIndex: number;
    schedule: MatchPairing[][];
    onAdvance: () => void;
    selectedLeague: 'Serie A' | 'Serie B';
}

const MatchdayResults: React.FC<MatchdayResultsProps> = ({ userTeam, league, lastMatchdayResults, currentMatchdayIndex, schedule, onAdvance, selectedLeague }) => {
    const sortedLeague = [...league].sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || (a.name > b.name ? 1 : -1));
    const userMatchResult = lastMatchdayResults.find(r => r.home === userTeam.name || r.away === userTeam.name);

    const formatScorers = (scorers: { name: string, minute: number }[]) => {
        if (scorers.length === 0) return '';
        const scorerCounts = scorers.reduce((acc, scorer) => {
            acc[scorer.name] = (acc[scorer.name] || { count: 0, minutes: [] });
            acc[scorer.name].count++;
            acc[scorer.name].minutes.push(scorer.minute);
            return acc;
        }, {} as { [key: string]: { count: number, minutes: number[] } });

        return Object.entries(scorerCounts).map(([name, data]) => `${name} (${data.minutes.join("', ")})`).join(', ');
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={{ ...styles.title, fontSize: '2rem' }}>Risultati Giornata {currentMatchdayIndex + 1}</h1>
            </div>

            {userMatchResult && (
                <div style={styles.card}>
                    <h3>La Tua Partita: {userMatchResult.home} vs {userMatchResult.away}</h3>
                    <div style={{ ...styles.resultRow, backgroundColor: 'rgba(0, 168, 255, 0.1)', marginBottom: '1rem', padding: '1rem', textAlign: 'center' }}>
                        <div style={{fontSize: '1.5rem'}}>{userMatchResult.home} <strong>{userMatchResult.homeScore} - {userMatchResult.awayScore}</strong> {userMatchResult.away}</div>
                    </div>
                    <h4>Telecronaca della partita</h4>
                    {userMatchResult.commentary ? (
                         <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: 'var(--text-secondary-color)' }}>
                            {userMatchResult.commentary}
                        </p>
                    ) : (
                        <div style={{...styles.loader, padding: '1rem', fontSize: '1rem'}}>
                            <div className="spinner" style={{width: '24px', height: '24px', margin: '0 auto 0.5rem auto'}}></div>
                            <p style={{margin: 0}}>Generazione telecronaca in corso...</p>
                        </div>
                    )}
                </div>
            )}


            <div style={styles.card}>
                <h3>Tutti i Risultati</h3>
                <div style={styles.resultsGrid}>
                    {lastMatchdayResults.map((result, index) => (
                        <div key={index} style={{ ...styles.resultRow, ...((result.home === userTeam.name || result.away === userTeam.name) && { backgroundColor: 'rgba(0, 168, 255, 0.1)' }) }}>
                            <div>{result.home} <strong>{result.homeScore} - {result.awayScore}</strong> {result.away}</div>
                            <div style={{ fontSize: '0.8rem', color: '#ccc', marginTop: '0.25rem', padding: '0 0.5rem' }}>
                                {result.scorers.home.length > 0 && <div style={{ textAlign: 'left' }}>{result.home}: {formatScorers(result.scorers.home)}</div>}
                                {result.scorers.away.length > 0 && <div style={{ textAlign: 'left' }}>{result.away}: {formatScorers(result.scorers.away)}</div>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={styles.card}>
                <h3>Classifica Aggiornata</h3>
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
            <button style={styles.button} onClick={onAdvance}>{currentMatchdayIndex < schedule.length - 1 ? 'Prossima Giornata' : 'Termina Stagione'}</button>
        </div>
    );
};

export default MatchdayResults;