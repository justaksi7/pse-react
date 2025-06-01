import express, { Request, Response } from "express";
import cors from "cors";
import { db } from '../src/database';
import { banker } from '../src/database/schema/banker.schema';
import { scheduler } from '../src/database/schema/scheduler.schema';
import { memory } from '../src/database/schema/memory.schema';
const app = express();
app.use(cors());
app.use(express.json());
const PORT = 3001;

// Table mapping for dynamic access
const tableMap: Record<string, any> = {
  banker,
  memory,
  scheduler,
  // Add more tables here as needed
};


app.get("/leaderboard/:table", (async (req: Request, res: Response) => {
  try {
    const tableName: string = req.params.table;
    console.log("Received request for table:", tableName);

    const tableSchema = tableMap[tableName];
    if (!tableSchema) {
      return res.status(400).json({ error: "Invalid table name" });
    }

    const leaderboardData = await db.select().from(tableSchema);
    res.json(leaderboardData);
  } catch (error: any) {
    console.error("Error fetching leaderboard data:", error);
    res.status(500).json({ error: "Failed to fetch leaderboard data" });
  }
}) as express.RequestHandler);

app.post("/leaderboard/:table", async (req: Request, res: Response): Promise<void> => {
  try {
    const tableName = req.params.table;
    const leaderboardData = req.body;
    console.log("Received leaderboard data:", leaderboardData);

    const tableSchema = tableMap[tableName];
    if (!tableSchema) {
      res.status(400).json({ error: "Invalid table name" });
      return;
    }

    await db.insert(tableSchema).values(leaderboardData);
    res.status(201).json({ message: "Leaderboard data inserted successfully" });
  } catch (error: any) {
    console.error("Error inserting leaderboard data:", error);
    res.status(500).json({ error: "Failed to insert leaderboard data" });
  }
});

app.listen(PORT, () => {
  console.log(`API läuft auf http://localhost:${PORT}`);
});