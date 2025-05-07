import {defineConfig} from 'drizzle-kit';

export default defineConfig({
    dialect: 'postgresql',
    out: './drizzle',
    casing: 'snake_case',
    schema: 'src/database/schema',
    dbCredentials: {
        url: "postgres://pse_db_user:securePassword123!@localhost:5432/pse_database",
    },
    migrations:{
        table:'migrations',
    },
});