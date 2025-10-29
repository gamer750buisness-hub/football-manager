import React, { useState } from 'react';
import { styles } from '../styles/styles';
import { Team, AllTeams, Player, ModalInfo } from '../types/types';
import { getPlayerValue } from '../logic/gameLogic';

interface TransferMarketProps {
    userTeam: Team;
    allTeams: AllTeams;
    budget: number;
    onAttemptPurchase: (player: Player & { teamName: string }) => void;
    onInitiateSell: (player: Player) => void;
    onClose: () => void;
}

const TransferMarket: React.FC<TransferMarketProps> = ({ userTeam, allTeams, budget, onAttemptPurchase, onInitiateSell, onClose }) => {
    const [transferSearchTerm, setTransferSearchTerm] = useState('');

    const allOtherPlayers = Object.entries(allTeams)
        .filter(([teamName]) => teamName !== userTeam.name)
        // FIX: Explicitly cast `team` to `Team` to resolve a TypeScript inference issue where it was being treated as `unknown`.
        .flatMap(([teamName, team]) => (team as Team).players.map(p => ({ ...p, teamName })));

    const recommendedPlayers = [...allOtherPlayers].sort((a, b) => b.power - a.power).slice(0, 10);

    const searchedPlayers = transferSearchTerm.length > 2
        ? allOtherPlayers.filter(p => p.name.toLowerCase().includes(transferSearchTerm.toLowerCase()))
        : [];

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={{ ...styles.title, fontSize: '2rem' }}>Mercato</h1>
                <p style={{ color: 'var(--text-secondary-color)', margin: '0.5rem 0 0' }}>
                    Budget: {budget.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })}
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={styles.card}>
                    <h3>Vendi Giocatori</h3>
                    <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '10px' }}>
                        {userTeam.players.sort((a, b) => b.power - a.power).map(player => (
                            <div key={player.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                                <div>
                                    <strong>{player.name}</strong> ({player.position})
                                    <br />
                                    <small>Valore: {getPlayerValue(player, userTeam.name).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })}</small>
                                </div>
                                <button onClick={() => onInitiateSell(player)} style={{ ...styles.button, padding: '0.3rem 0.6rem', fontSize: '0.8rem', margin: 0, backgroundColor: '#c0392b' }}>Vendi</button>
                            </div>
                        ))}
                    </div>
                </div>
                <div style={styles.card}>
                    <h3>Compra Giocatori</h3>
                    <input
                        type="text"
                        placeholder="Cerca un giocatore..."
                        style={styles.searchInput}
                        value={transferSearchTerm}
                        onChange={(e) => setTransferSearchTerm(e.target.value)}
                    />
                    <div style={{ maxHeight: '340px', overflowY: 'auto', paddingRight: '10px' }}>
                        {searchedPlayers.length > 0 ? (
                            <>
                                <h4>Risultati Ricerca</h4>
                                {searchedPlayers.map(player => (
                                    <div key={player.name + player.teamName} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                                        <div>
                                            <strong>{player.name}</strong> ({player.position})
                                            <br />
                                            <small>{player.teamName} - Prezzo: {getPlayerValue(player, player.teamName).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })}</small>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            {budget < getPlayerValue(player, player.teamName) && (
                                                <span style={styles.disclaimerText}>Troppo costoso</span>
                                            )}
                                            <button onClick={() => onAttemptPurchase(player)} style={{ ...styles.button, padding: '0.3rem 0.6rem', fontSize: '0.8rem', margin: 0 }}>Compra</button>
                                        </div>
                                    </div>
                                ))}
                            </>
                        ) : (
                            <>
                                <h4>Consigliati</h4>
                                {recommendedPlayers.map(player => (
                                    <div key={player.name + player.teamName} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                                        <div>
                                            <strong>{player.name}</strong> ({player.position})
                                            <br />
                                            <small>{player.teamName} - Prezzo: {getPlayerValue(player, player.teamName).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })}</small>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            {budget < getPlayerValue(player, player.teamName) && (
                                                <span style={styles.disclaimerText}>Troppo costoso</span>
                                            )}
                                            <button onClick={() => onAttemptPurchase(player)} style={{ ...styles.button, padding: '0.3rem 0.6rem', fontSize: '0.8rem', margin: 0 }}>Compra</button>
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            </div>

            <button
                style={{ ...styles.button, backgroundColor: '#555', marginTop: '1.5rem' }}
                onClick={onClose}
            >
                Chiudi Mercato
            </button>
        </div>
    );
};

export default TransferMarket;