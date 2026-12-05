import { z } from "zod";

const price = z
    .number({ error: "price must be a number" })
    .min(1, "price must be greater than or equal to 1(NPR)");

export const createServiceSchema = z.object({
    name: z.string({ error: "name is required" }).trim().min(3, "name must be at least 3 charachters long"),
    description: z.string().trim().optional(),
    price,
});

export const updateServiceSchema = createServiceSchema
    .partial()
    .extend({ isActive: z.boolean({ error: "isActive must be a boolean" }).optional() })
    .refine((data) => Object.keys(data).length > 0, "No data provided for update");