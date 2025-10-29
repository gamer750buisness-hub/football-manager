import React from 'react';
import { styles } from '../styles/styles';
import { NegotiationState } from '../types/types';

interface NegotiationModalProps {
    negotiationState: NegotiationState;
    budget: number;
    onCounterResponse: (accept: boolean) => void;
    onClose: () => void;
}

const NegotiationModal: React.FC<NegotiationModalProps> = ({ negotiationState, budget, onCounterResponse, onClose }) => {
    if (!negotiationState) return null;

    return (
        <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
                <h2 style={{ textAlign: 'center', marginTop: 0 }}>Trattativa in Corso</h2>
                <div style={{ textAlign: 'center', minHeight: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <p>{negotiationState.message}</p>
                </div>
                {negotiationState.status === 'pending' && <div className="spinner"></div>}

                {negotiationState.status === 'counter_offer' && (
                    <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '1.5rem' }}>
                        <button
                            onClick={() => onCounterResponse(true)}
                            style={{ ...styles.button, margin: 0, ...(negotiationState.action === 'buy' && budget < negotiationState.counterValue! ? styles.buttonDisabled : {}) }}
                            disabled={negotiationState.action === 'buy' && budget < negotiationState.counterValue!}
                        >
                            Accetta
                        </button>
                        <button onClick={() => onCounterResponse(false)} style={{ ...styles.button, backgroundColor: '#c0392b', margin: 0 }}>Rifiuta</button>
                    </div>
                )}

                {negotiationState.status === 'resolved' && (
                    <button onClick={onClose} style={{ ...styles.button, width: '100%', marginTop: '1.5rem' }}>Chiudi</button>
                )}
            </div>
        </div>
    );
};

export default NegotiationModal;
