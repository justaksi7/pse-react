import {defineConfig} from 'drizzle-kit';

export default defineConfig({
    dialect: 'postgresql',
    out: './drizzle',
    casing: 'snake_case',
    schema: 'src/database/schema',
    dbCredentials: {
        url: "postgres://balkan:balkan@141.100.232.166:5432/stakkenan",
    },
    migrations:{
        table:'migrations',
    },
});