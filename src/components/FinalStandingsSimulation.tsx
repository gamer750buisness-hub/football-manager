import React from 'react';
import { styles } from '../styles/styles';
import { LeagueTeam } from '../types/types';

interface FinalStandingsSimulationProps {
    league: LeagueTeam[];
    onBack: () => void;
}

const FinalStandingsSimulation: React.FC<FinalStandingsSimulationProps> = ({ league, onBack }) => {
    if (!league.length) return null;
    const sortedLeague = [...league].sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || (a.name > b.name ? 1 : -1));
    const champion = sortedLeague[0];

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={{ ...styles.title, fontSize: '2rem' }}>Classifica Finale Simulazione</h1>
                <p style={{ marginTop: '0.5rem', fontSize: '1.2rem' }}>🏆 Campione: <strong>{champion.name}</strong> 🏆</p>
            </div>

            <div style={styles.card}>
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
                        {sortedLeague.map((team, index) => (
                            <tr key={team.name}>
                                <td style={styles.td}>{index + 1}</td>
                                <td style={styles.td}>{team.name}</td>
                                <td style={styles.td}>{team.played}</td>
                                <td style={styles.td}>{team.wins}</td>
                                <td style={styles.td}>{team.draws}</td>
                                <td style={styles.td}>{team.losses}</td>
                                <td style={styles.td}>{team.goalsFor}</td>
                                <td style={styles.td}>{team.goalsAgainst}</td>
                                <td style={styles.td}>{team.goalDifference}</td>
                                <td style={styles.td}>{team.points}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <button style={{ ...styles.button, backgroundColor: '#555' }} onClick={onBack}>
                Torna alla Selezione
            </button>
        </div>
    );
};

export default FinalStandingsSimulation;