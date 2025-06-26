import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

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
                data.sort((a: { points: number }, b: { points: number }) => b.points - a.points);
                setLeaderboard(data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchLeaderboard();
    }, [reloadTrigger, table]);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <Card className="w-full max-w-2xl shadow-lg">
                <CardHeader>
                    <CardTitle className="text-3xl text-center">Leaderboard</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-background border border-border rounded-md">
                            <thead>
                                <tr className="bg-muted">
                                    <th className="py-2 px-4 border-b text-left">Rank</th>
                                    <th className="py-2 px-4 border-b text-left">Name</th>
                                    <th className="py-2 px-4 border-b text-left">Score</th>
                                    <th className="py-2 px-4 border-b text-left">Semester</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaderboard.map((entry, index) => (
                                    <tr key={index} className="hover:bg-accent">
                                        <td className="py-2 px-4 border-b">{index + 1}</td>
                                        <td className="py-2 px-4 border-b">{entry.name}</td>
                                        <td className="py-2 px-4 border-b">{entry.points}</td>
                                        <td className="py-2 px-4 border-b">{entry.semester}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}