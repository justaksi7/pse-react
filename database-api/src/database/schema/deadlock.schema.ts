import { pgTable, text, integer} from "drizzle-orm/pg-core";

export const deadlock = pgTable("deadlock", {
    name: text("name").primaryKey(),
    points: integer("points").notNull(),
    semester: text("semester"),
});
