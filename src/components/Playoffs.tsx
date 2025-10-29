import React from 'react';
import { styles } from '../styles/styles';
import { PlayoffBracket, PlayoffMatch } from '../types/types';

interface PlayoffsProps {
    bracket: PlayoffBracket;
    onContinue: () => void;
}

const MatchResultDisplay: React.FC<{ match: PlayoffMatch }> = ({ match }) => {
    const homeIsWinner = match.winner === match.home.name;
    return (
        <div style={styles.playoffMatch}>
            <p>
                <span style={homeIsWinner ? styles.playoffWinner : {}}>{match.home.name}</span>
                <strong> {match.homeScore} - {match.awayScore} </strong>
                <span style={!homeIsWinner ? styles.playoffWinner : {}}>{match.away.name}</span>
            </p>
        </div>
    );
};

const Playoffs: React.FC<PlayoffsProps> = ({ bracket, onContinue }) => {
    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={{ ...styles.title, fontSize: '2.2rem' }}>Playoff Serie B</h1>
                <p style={{ color: 'var(--text-secondary-color)', margin: '0.5rem 0 0' }}>
                    La battaglia per l'ultimo posto in Serie A!
                </p>
            </div>

            <div style={styles.card}>
                <div style={styles.playoffBracket}>
                    {/* Preliminary Column */}
                    <div style={styles.playoffColumn}>
                        <h4 style={{ textAlign: 'center' }}>Turno Preliminare</h4>
                        {bracket.preliminary.map((match, index) => (
                            <MatchResultDisplay key={index} match={match} />
                        ))}
                    </div>

                    {/* Semi-finals Column */}
                    <div style={styles.playoffColumn}>
                        <h4 style={{ textAlign: 'center' }}>Semifinali</h4>
                        {bracket.semiFinals.map((match, index) => (
                            <MatchResultDisplay key={index} match={match} />
                        ))}
                    </div>

                    {/* Final Column */}
                    <div style={styles.playoffColumn}>
                        <h4 style={{ textAlign: 'center' }}>Finale</h4>
                        <MatchResultDisplay match={bracket.final} />
                    </div>
                </div>
            </div>
             <div style={{...styles.card, textAlign: 'center', backgroundColor: 'rgba(39, 174, 96, 0.15)'}}>
                <h3>🎉 <strong>{bracket.winner}</strong> vince i playoff ed è promosso in Serie A! 🎉</h3>
            </div>


            <button style={styles.button} onClick={onContinue}>
                Vai alla Gazzetta
            </button>
        </div>
    );
};

export default Playoffs;
