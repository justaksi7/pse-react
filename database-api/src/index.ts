import express, { Request, Response } from "express";
import cors from "cors";
import { db } from '../src/database';
import { banker } from '../src/database/schema/banker.schema';
import { scheduler } from '../src/database/schema/scheduler.schema';
import { memory } from '../src/database/schema/memory.schema';
import {eq} from "drizzle-orm";
import { deadlock } from "./database/schema/deadlock.schema";
import { paging } from '../src/database/schema/paging.schema';

const app = express();
app.use(cors({
  origin: ['http://localhost', 'http://localhost:80', 'http://localhost:3030'],
  credentials: true // if you use cookies/auth
}));
app.use(express.json());
const PORT = 3001;

// Table mapping for dynamic access
const tableMap: Record<string, any> = {
  banker,
  memory,
  scheduler,
  deadlock,
  paging,
  // Add more tables here as needed
};

function getCurrentSemester(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // JavaScript months are 0-based

  if (month >= 4 && month <= 9) {
    // Summer Semester: April - September
    return `SS${year.toString().slice(-2)}`; // e.g., SS25
  } else {
    // Winter Semester: October - March
    const winterYear = month >= 10 ? year : year - 1;
    return `WS${winterYear.toString().slice(-2)}`; // e.g., WS24
  }
}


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
     const semester =getCurrentSemester();
     const enrichedData={ ...leaderboardData, semester };
    await db.insert(tableSchema).values(enrichedData);
    res.status(201).json({ message: "Leaderboard data inserted successfully" });
  } catch (error: any) {
    console.error("Error inserting leaderboard data:", error);
    res.status(500).json({ error: "Failed to insert leaderboard data" });
  }
});

app.delete("/leaderboard/:table/:name", async (req: Request, res: Response): Promise<void> => {
  try {
    const tableName = req.params.table;
    const name = req.params.name;
    console.log("Received request to delete entry:", name, "from table:", tableName);

    const tableSchema = tableMap[tableName];
    if (!tableSchema) {
      res.status(400).json({ error: "Invalid table name" });
      return;
    }

    const nameColumn = tableSchema.columns?.name;
    console.log("Name column:", nameColumn);
    console.log("Table schema:", tableSchema.columns);
    if (!nameColumn) {
      res.status(400).json({ error: "This table does not have a 'name' column" });
      return;
    }

    const result = await db.delete(tableSchema)
      .where(eq(nameColumn, name));  // ✅ proper Drizzle way

    if (result.numDeletedRows === 0) {
      res.status(404).json({ error: "Entry not found" });
    } else {
      res.status(200).json({ message: "Entry deleted successfully" });
    }

  } catch (error: any) {
    console.error("Error deleting leaderboard entry:", error);
    res.status(500).json({ error: "Failed to delete leaderboard entry" });
  }
});

app.listen(PORT, () => {
  console.log(`API läuft auf http://localhost:${PORT}`);
});