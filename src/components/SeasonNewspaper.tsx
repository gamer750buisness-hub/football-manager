import React from 'react';
import { styles } from '../styles/styles';
import { LeagueTeam } from '../types/types';

interface SeasonNewspaperProps {
    serieALeague: LeagueTeam[];
    promotedTeams: string[];
    onNextSeason: () => void;
    seasonNumber: number;
}

const SeasonNewspaper: React.FC<SeasonNewspaperProps> = ({ serieALeague, promotedTeams, onNextSeason, seasonNumber }) => {
    const sortedA = [...serieALeague].sort((a, b) => b.points - a.points);
    
    const champion = sortedA[0];
    const relegated = sortedA.slice(-3);

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={{ ...styles.title, fontSize: '2.2rem' }}>Gazzetta della Stagione</h1>
                <p style={{ color: 'var(--text-secondary-color)', margin: '0.5rem 0 0' }}>
                    Si conclude la stagione {seasonNumber}! Ecco tutti i verdetti.
                </p>
            </div>
            <div style={styles.card}>
                <h2>🏆 <strong>{champion?.name || ''}</strong> Campione d'Italia! 🏆</h2>
            </div>
            <div style={styles.newspaperVerdicts}>
                <div style={styles.card}>
                    <h3 style={{color: '#27ae60'}}>🎉 Promosse in Serie A</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {promotedTeams.map((teamName, index) => (
                            <li key={teamName} style={{ margin: '0.5rem 0', fontSize: '1.1rem' }}>
                                <strong>{index + 1}. {teamName}</strong>
                            </li>
                        ))}
                    </ul>
                </div>
                <div style={styles.card}>
                    <h3 style={{color: '#e74c3c'}}>💔 Retrocesse in Serie B</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {relegated.map((team, index) => (
                            <li key={team.name} style={{ margin: '0.5rem 0', fontSize: '1.1rem' }}>
                                {sortedA.length - 2 + index}. {team.name}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <button style={styles.button} onClick={onNextSeason}>
                Inizia la Stagione {seasonNumber + 1}
            </button>
        </div>
    );
};

export default SeasonNewspaper;
