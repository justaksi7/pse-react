import { useFetchLeaderboard } from "../hooks/useFetchLeaderboard";

export const Leaderboard = ({ reloadTrigger }: { reloadTrigger: any }) => {
    const leaderboardData = useFetchLeaderboard(reloadTrigger);
    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h1 className="text-4xl font-bold mb-4">Leaderboard</h1>
            <table className="min-w-full bg-white border border-gray-300">
                <thead>
                    <tr>
                        <th className="py-2 px-4 border-b">Rank</th>
                        <th className="py-2 px-4 border-b">Name</th>
                        <th className="py-2 px-4 border-b">Score</th>
                    </tr>
                </thead>
                <tbody>
                    {leaderboardData.map((entry, index) => (
                        <tr key={index} className="hover:bg-gray-100">
                            <td className="py-2 px-4 border-b">{index + 1}</td>
                            <td className="py-2 px-4 border-b">{entry.name}</td>
                            <td className="py-2 px-4 border-b">{entry.points}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}