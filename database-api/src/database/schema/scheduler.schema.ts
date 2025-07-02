import { pgTable, text, timestamp, integer } from "drizzle-orm/pg-core";

export const scheduler= pgTable("scheduler", {
    name: text("name").primaryKey(),
    points: integer("points").notNull(),
    semester: text("semester"),
})