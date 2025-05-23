import {drizzle} from 'drizzle-orm/node-postgres';
import { databaseSchema } from './schema'


export const db= drizzle({
    connection: "postgres://pse_db_user:securePassword123!@localhost:5432/pse_database",
    casing: 'snake_case',
    schema: databaseSchema,
});

export type Database = typeof db;