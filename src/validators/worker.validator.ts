import { z } from "zod";

export const availablitySchema = z.object({
    isAvailable: z.boolean({ error: "isAvailable must be a boolean" }),
});