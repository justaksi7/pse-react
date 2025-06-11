import { useState, useEffect } from "react";

export const Leaderboard = ({
    reloadTrigger,
    table,
}: {
    reloadTrigger: any;
    table?: string;
}) => {
    const [leaderboard, setLeaderboard] = useState<any[]>([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await fetch(`http://localhost:3001/leaderboard/${table}`);
                if (!response.ok) throw new Error('Fehler beim Laden des Leaderboards');
                const data = await response.json();
                console.log("Fetched leaderboard data:", data);
                data.sort((a: { points: number }, b: { points: number }) => b.points - a.points);
                setLeaderboard(data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchLeaderboard();
    }, [reloadTrigger, table]);

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h1 className="text-4xl font-bold mb-4">Leaderboard</h1>
            <table className="min-w-full bg-white border border-gray-300">
                <thead>
                    <tr>
                        <th className="py-2 px-4 border-b">Rank</th>
                        <th className="py-2 px-4 border-b">Name</th>
                        <th className="py-2 px-4 border-b">Score</th>
                        <th className="py-2 px-4 border-b">Semester</th>
                    </tr>
                </thead>
                <tbody>
                    {leaderboard.map((entry, index) => (
                        <tr key={index} className="hover:bg-gray-100">
                            <td className="py-2 px-4 border-b">{index + 1}</td>
                            <td className="py-2 px-4 border-b">{entry.name}</td>
                            <td className="py-2 px-4 border-b">{entry.points}</td>
                            <td className="py-2 px-4 border-b">{entry.semester}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}