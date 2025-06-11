import { banker } from "./banker.schema";
import { scheduler } from "./scheduler.schema";
import { memory } from "./memory.schema";
import { deadlock } from "./deadlock.schema";

export const databaseSchema = {
    ...scheduler,
    ...banker,
    ...memory,
    ...deadlock,
    // Add other schemas here as needed
};
