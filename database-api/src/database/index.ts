import {drizzle} from 'drizzle-orm/node-postgres';
import { databaseSchema } from './schema'


export const db= drizzle({
    connection: "postgres://balkan:balkan@141.100.232.166:5432/stakkenan",
    casing: 'snake_case',
    schema: databaseSchema,
});

export type Database = typeof db;