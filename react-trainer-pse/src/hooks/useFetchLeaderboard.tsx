import { useState, useEffect } from 'react';

export function useFetchLeaderboard(reloadTrigger: any, table: string = "banker") {
    const [leaderboard, setLeaderboard] = useState<any[]>([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await fetch(`http://localhost:3001/leaderboard/${table}`);
                if (!response.ok) throw new Error('Fehler beim Laden des Leaderboards');
                const data = await response.json();
                console.log("Fetched leaderboard data:", data);
                setLeaderboard(data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchLeaderboard();
    }, [reloadTrigger, table]);
    return leaderboard;
}