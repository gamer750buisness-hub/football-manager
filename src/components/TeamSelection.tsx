import React, { useState } from 'react';
import { styles } from '../styles/styles';
import { ALL_TEAMS_DATA } from '../constants/teams';
import { SERIE_A_TEAMS, SERIE_B_TEAMS } from '../constants/leagues';
import { Team } from '../types/types';

interface TeamSelectionProps {
    selectedLeague: 'Serie A' | 'Serie B';
    onStartGame: (teamName: string) => void;
    onSimulateSeason: (league: 'Serie A' | 'Serie B') => void;
    onBack: () => void;
}

const TeamSelection: React.FC<TeamSelectionProps> = ({ selectedLeague, onStartGame, onSimulateSeason, onBack }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const teamsToShow = selectedLeague === 'Serie A' ? SERIE_A_TEAMS : SERIE_B_TEAMS;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>Football Manager</h1>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary-color)', marginTop: '0.5rem' }}>
                    Scegli la tua squadra dalla {selectedLeague} per iniziare la tua carriera o simula l'intero campionato.
                </p>
            </div>
            <button
                style={{ ...styles.button, margin: '0 auto 2rem auto' }}
                onClick={() => onSimulateSeason(selectedLeague)}
            >
                Simula Intero Campionato
            </button>
            <input
                type="text"
                placeholder="Cerca la tua squadra per iniziare..."
                style={styles.searchInput}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div style={styles.teamSelectionGrid}>
                {teamsToShow.filter(name => name.toLowerCase().includes(searchTerm.toLowerCase())).map(teamName => {
                    const teamData = ALL_TEAMS_DATA[teamName];
                    const isTeamDisabled = !teamData || (teamData as Team).players.length === 0;

                    if (isTeamDisabled) {
                        return (
                            <div key={teamName} style={styles.teamCardDisabled}>
                                {teamName}
                            </div>
                        );
                    }

                    return (
                        <div
                            key={teamName}
                            style={styles.teamCard}
                            onClick={() => onStartGame(teamName)}
                            onMouseOver={(e) => {
                                e.currentTarget.style.borderColor = 'var(--primary-color)';
                                e.currentTarget.style.transform = 'translateY(-3px)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.borderColor = 'transparent';
                                e.currentTarget.style.transform = 'translateY(0)';
                            }}
                        >
                            {teamName}
                        </div>
                    )
                })}
            </div>
            <button
                style={{ ...styles.button, backgroundColor: '#555', margin: '2rem auto 0 auto' }}
                onClick={onBack}
            >
                Indietro
            </button>
        </div>
    );
};

export default TeamSelection;
