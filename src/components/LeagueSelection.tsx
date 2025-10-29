import React from 'react';
import { styles } from '../styles/styles';

interface LeagueSelectionProps {
    onSelectLeague: (league: 'Serie A' | 'Serie B') => void;
}

const LeagueSelection: React.FC<LeagueSelectionProps> = ({ onSelectLeague }) => {
    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>Football Manager</h1>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary-color)', marginTop: '0.5rem' }}>
                    Seleziona un campionato per iniziare.
                </p>
            </div>
            <div style={{ marginTop: '2rem' }}>
                <h2 style={{ textAlign: 'center', color: 'var(--text-secondary-color)' }}>Campionati Disponibili</h2>
                <div style={styles.teamSelectionGrid}>
                    <div
                        style={styles.teamCard}
                        onClick={() => onSelectLeague('Serie A')}
                        onMouseOver={(e) => {
                            e.currentTarget.style.borderColor = 'var(--primary-color)';
                            e.currentTarget.style.transform = 'translateY(-3px)';
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.borderColor = 'transparent';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <h3>Serie A</h3>
                    </div>
                    <div
                        style={styles.teamCard}
                        onClick={() => onSelectLeague('Serie B')}
                        onMouseOver={(e) => {
                            e.currentTarget.style.borderColor = 'var(--primary-color)';
                            e.currentTarget.style.transform = 'translateY(-3px)';
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.borderColor = 'transparent';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <h3>Serie B</h3>
                    </div>
                    <div style={styles.teamCardDisabled}>
                        <h3>Prossimamente...</h3>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LeagueSelection;
