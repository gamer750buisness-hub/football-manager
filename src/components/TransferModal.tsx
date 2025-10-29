import React from 'react';
import { styles } from '../styles/styles';
import { ModalInfo } from '../types/types';
import { getPlayerValue } from '../logic/gameLogic';

interface TransferModalProps {
    modalInfo: ModalInfo | null;
    onClose: () => void;
    onConfirm: () => void;
}

const TransferModal: React.FC<TransferModalProps> = ({ modalInfo, onClose, onConfirm }) => {
    if (!modalInfo) return null;

    const { player, action } = modalInfo;
    const value = getPlayerValue(player, modalInfo.fromTeamName);
    const title = action === 'buy' ? 'Conferma Acquisto' : 'Conferma Cessione';
    const buttonText = action === 'buy' ? 'Invia Proposta' : 'Proponi Cessione';
    const buttonColor = action === 'buy' ? 'var(--primary-color)' : '#c0392b';

    return (
        <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
                <button style={styles.modalCloseButton} onClick={onClose}>×</button>
                <h2 style={{ textAlign: 'center', marginTop: 0 }}>{title}</h2>
                <div style={{ ...styles.card, backgroundColor: '#444' }}>
                    <h3>{player.name}</h3>
                    <p><strong>Ruolo:</strong> {player.position}</p>
                    <p><strong>Valore di Mercato:</strong> {value.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })}</p>
                    {player.position.includes('Portiere') ? (
                        <p><strong>Gol Subiti:</strong> {player.goalsConceded}</p>
                    ) : (
                        <p><strong>Gol in stagione:</strong> {player.goals}</p>
                    )}
                </div>
                <button
                    onClick={onConfirm}
                    style={{ ...styles.button, backgroundColor: buttonColor, width: '100%', padding: '1rem' }}
                >
                    {buttonText}
                </button>
            </div>
        </div>
    );
};

export default TransferModal;