import React from 'react';
import { styles } from '../styles/styles';

interface LoaderProps {
    message: string;
}

const Loader: React.FC<LoaderProps> = ({ message }) => {
    return (
        <div style={styles.container}>
            <div style={styles.loader}>
                <p>{message}</p>
                <div className="spinner"></div>
            </div>
        </div>
    );
};

export default Loader;
