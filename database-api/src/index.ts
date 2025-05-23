import express from "express";
import cors from "cors";
import { db } from '../src/database';
import { banker } from '../src/database/schema/banker.schema';
import { table } from "console";

const app = express();
app.use(cors());
const PORT = 3001;

app.get("/leaderboard/:table", async (req, res) => {
  try {
  const tableName = req.params;
    const leaderboardData = await db.select().from(banker);
    res.json(leaderboardData);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch leaderboard data" });
  }
});

app.use(express.json()); // Add this middleware at the top, before your routes

app.post("/leaderboard/:table", async (req, res) => {
  try {
    const tableName = req.params.table;
    const leaderboardData = req.body; // This will now be parsed JSON
    console.log("Received leaderboard data:", leaderboardData);
    await db.insert(banker).values(leaderboardData);
    res.status(201).json({ message: "Leaderboard data inserted successfully" });
  } catch (error) {
    console.error("Error inserting leaderboard data:", error);
    res.status(500).json({ error: "Failed to insert leaderboard data" });
  }
});

app.listen(PORT, () => {
  console.log(`API läuft auf http://localhost:${PORT}`);
});