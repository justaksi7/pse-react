import { banker } from "./banker.schema";
import { scheduler } from "./scheduler.schema";

export const databaseSchema = {
    ...scheduler,
    ...banker
    // Add other schemas here as needed
};
