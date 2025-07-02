import { useState, useEffect, useCallback } from "react";

export function useLeaderboard(table: string) {
  const [leaderboardData, setLeaderboardData] = useState<{ points: number }[]>([]);
  const [reload, setReload] = useState(0);

  // Fetch leaderboard data for ranking in SuccessModal
  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const res = await fetch(`http://localhost:3001/leaderboard/${table}`);
        if (!res.ok) throw new Error("Failed to fetch leaderboard");
        const data = await res.json();
        setLeaderboardData(Array.isArray(data) ? data : []);
      } catch {
        setLeaderboardData([]);
      }
    }
    fetchLeaderboard();
  }, [table, reload]);

  // Save score for the current table
  const handleSaveScore = useCallback(async (scoreData: { name: string; points: number }) => {
    try {
      const response = await fetch(`http://localhost:3001/leaderboard/${table}` , {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(scoreData),
      });
      if (!response.ok) throw new Error("Error saving score");
      setReload(prev => prev + 1);
      return Promise.resolve();
    } catch (error) {
      console.error(error);
      return Promise.reject(error);
    }
  }, [table]);

  return { leaderboardData, handleSaveScore, reload };
}
