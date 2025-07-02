import { pgTable, text, integer } from "drizzle-orm/pg-core";

export const memory= pgTable("memory", {
    name: text("name").primaryKey(),
    points: integer("points").notNull(),
    semester: text("semester"),
})