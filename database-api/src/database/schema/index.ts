import { banker } from "./banker.schema";
import { scheduler } from "./scheduler.schema";
import { memory } from "./memory.schema";

export const databaseSchema = {
    ...scheduler,
    ...banker,
    ...memory,
    // Add other schemas here as needed
};
