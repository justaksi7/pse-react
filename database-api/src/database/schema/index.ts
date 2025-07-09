import { banker } from "./banker.schema";
import { scheduler } from "./scheduler.schema";
import { memory } from "./memory.schema";
import { deadlock } from "./deadlock.schema";
import { paging } from "./paging.schema";

export const databaseSchema = {
    ...scheduler,
    ...banker,
    ...memory,
    ...deadlock,
    ...paging,
    // Add other schemas here as needed
};
