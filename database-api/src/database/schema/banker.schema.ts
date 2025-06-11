import { pgTable, text, integer } from "drizzle-orm/pg-core";

export const banker= pgTable("banker", {
    name: text("name").primaryKey(),
    points: integer("points").notNull(),
    semester: text("semester"),
})