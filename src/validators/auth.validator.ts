import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ message: "Invalid email address" }));

export const registerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, "full name must be atleast 3 charachters long")
    .max(15, "full name must be atmost 15 charachters long"),
  email,
  password: z
    .string()
    .min(6, "password must be at least 6 characters long")
    .max(12, "password must be at most 12 characters long")
    .refine((p) => Buffer.byteLength(p) <= 72, "password is too long (max 72 bytes)"),
    phone: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits long").optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(3, "password must be at least 3 characters long"),
});
