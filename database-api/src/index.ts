import express from "express";
import cors from "cors";
import { db } from '../src/database';
import { banker } from '../src/database/schema/banker.schema';
import { scheduler } from '../src/database/schema/scheduler.schema';
import { memory } from '../src/database/schema/memory.schema';
import { table } from "console";
const app = express();
app.use(cors());
const PORT = 3001;

app.get("/leaderboard/:table", async (req, res) => {
  try {
    const tableName: string = req.params.table;
    console.log("Received request for table:", tableName);

    if(tableName === "banker") {     
    const leaderboardData = await db.select().from(banker);
    res.json(leaderboardData);
    }
    else if(tableName === "memory") {
      const leaderboardData = await db.select().from(memory);
      res.json(leaderboardData);
    }
    else if(tableName === "scheduler") {
      const leaderboardData = await db.select().from(scheduler);
      res.json(leaderboardData);
    }

  } catch (error) {
    console.error("Error fetching leaderboard data:", error);
    res.status(500).json({ error: "Failed to fetch leaderboard data" });
  }

});

app.use(express.json()); // Add this middleware at the top, before your routes

app.post("/leaderboard/:table", async (req, res) => {
  try {
    const tableName = req.params.table;
    const leaderboardData = req.body; // This will now be parsed JSON
    console.log("Received leaderboard data:", leaderboardData);
    if (tableName=== "banker") {
      await db.insert(banker).values(leaderboardData);
      res.status(201).json({ message: "Leaderboard data inserted successfully" });
    }
    else if (tableName === "memory") {
      await db.insert(memory).values(leaderboardData);
      res.status(201).json({ message: "Leaderboard data inserted successfully" });
    }
    else if (tableName === "scheduler") {
      await db.insert(scheduler).values(leaderboardData);
      res.status(201).json({ message: "Leaderboard data inserted successfully" });
    }
    
  } catch (error) {
    console.error("Error inserting leaderboard data:", error);
    res.status(500).json({ error: "Failed to insert leaderboard data" });
  }
});

app.listen(PORT, () => {
  console.log(`API läuft auf http://localhost:${PORT}`);
});