import React from 'react';
import { styles } from '../styles/styles';

interface IntroProps {
    onStart: () => void;
}

const Intro: React.FC<IntroProps> = ({ onStart }) => {
    return (
        <div style={styles.introContainer}>
            <h1 style={styles.introTitle}>
                F<span role="img" aria-label="football">⚽⚽</span>TBALL MANAGER
            </h1>
            <button
                style={{ ...styles.button, padding: '1rem 2.5rem', fontSize: '1.2rem' }}
                onClick={onStart}
                onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                }}
            >
                Inizia
            </button>
        </div>
    );
};

export default Intro;