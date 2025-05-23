import { useState, useEffect } from 'react';

export const useFetchLeaderboard = (reloadTrigger: any = null) => {
    const [leaderboard, setLeaderboard] = useState<any[]>([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await fetch('http://localhost:3001/leaderboard/banker');
                if (!response.ok) throw new Error('Fehler beim Laden des Leaderboards');
                const data = await response.json();
                setLeaderboard(data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchLeaderboard();
    }, [reloadTrigger]); // reloadTrigger als Dependency

    return leaderboard;
};