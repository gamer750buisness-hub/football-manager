import React from 'react';
import { styles } from '../styles/styles';
import { Team, MatchPairing, Player } from '../types/types';

interface LineupSelectionProps {
    userTeam: Team;
    schedule: MatchPairing[][];
    currentMatchdayIndex: number;
    selectedPlayers: string[];
    onPlayerToggle: (playerName: string) => void;
    onConfirm: () => void;
    onCancel: () => void;
}

const LineupSelection: React.FC<LineupSelectionProps> = ({ userTeam, schedule, currentMatchdayIndex, selectedPlayers, onPlayerToggle, onConfirm, onCancel }) => {

    const selectedPlayerObjects = userTeam.players.filter(p => selectedPlayers.includes(p.name));
    const selectedGoalkeepers = selectedPlayerObjects.filter(p => p.position.includes('Portiere')).length;
    const isLineupValid = selectedPlayers.length === 11 && selectedGoalkeepers === 1;

    const groupedPlayers = userTeam.players.reduce((acc, player) => {
        const position = player.position === 'Portiere' ? 'Portieri'
            : player.position === 'Difensore' ? 'Difensori'
            : player.position === 'Centrocampista' ? 'Centrocampisti'
            : 'Attaccanti';
        if (!acc[position]) acc[position] = [];
        acc[position].push(player);
        return acc;
    }, {} as { [key: string]: Player[] });

    const nextMatch = schedule[currentMatchdayIndex].find(m => m.home === userTeam.name || m.away === userTeam.name);
    const opponentName = nextMatch?.home === userTeam.name ? nextMatch?.away : nextMatch?.home;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={{ ...styles.title, fontSize: '2rem' }}>Seleziona Formazione</h1>
                <p style={{ color: 'var(--text-secondary-color)', margin: '0.5rem 0 0' }}>
                    Giornata {currentMatchdayIndex + 1} vs <strong>{opponentName}</strong>
                </p>
            </div>

            <div style={styles.card}>
                <h3>Stato Selezione</h3>
                <p>Giocatori Selezionati: {selectedPlayers.length} / 11</p>
                <p>Portieri: {selectedGoalkeepers} / 1 (Obbligatorio)</p>
            </div>

            <div style={styles.card}>
                <h3>Rosa</h3>
                {['Portieri', 'Difensori', 'Centrocampisti', 'Attaccanti'].map(group => (
                    <div key={group}>
                        <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>{group}</h4>
                        {groupedPlayers[group]?.sort((a, b) => b.power - a.power).map(player => (
                            <div
                                key={player.name}
                                style={{
                                    ...styles.lineupPlayerRow,
                                    ...(selectedPlayers.includes(player.name) ? styles.lineupPlayerRowSelected : {})
                                }}
                                onClick={() => onPlayerToggle(player.name)}
                            >
                                <input type="checkbox" readOnly checked={selectedPlayers.includes(player.name)} style={{ marginRight: '1rem' }} />
                                <span style={{ flex: 1 }}>{player.name}</span>
                                <span style={{ flex: 1, color: '#aaa' }}>{player.position}</span>
                                <span style={{ flex: 0.5 }}>Forma: {player.forma}</span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            <button
                style={{ ...styles.button, ...(isLineupValid ? {} : styles.buttonDisabled) }}
                onClick={onConfirm}
                disabled={!isLineupValid}
            >
                Conferma e Gioca
            </button>
            <button
                style={{ ...styles.button, backgroundColor: '#555' }}
                onClick={onCancel}
            >
                Annulla
            </button>
        </div>
    );
};

export default LineupSelection;