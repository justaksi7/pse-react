import { pgTable, text, integer } from "drizzle-orm/pg-core";

export const paging = pgTable("paging", {
    name: text("name").primaryKey(),
    points: integer("points").notNull(),
    semester: text("semester"),
  });