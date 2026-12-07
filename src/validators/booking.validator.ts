import { z } from "zod";

export const MAX_SCHEDULE_DAYS_AHEAD = 30;

export const createBookingSchema = z.object({
  serviceType: z
    .string({ error: "serviceType is required" })
    .trim()
    .toLowerCase()
    .min(1, "serviceType is required"),
  description: z
    .string()
    .trim()
    .max(300, "description must be at most 300 characters")
    .optional(),
  location: z.object(
    {
      address: z
        .string({ error: "address is required" })
        .trim()
        .min(1, "address is required"),
      coordinates: z.tuple(
        [
          z
            .number()
            .min(-180, "longitude must be between -180 and 180")
            .max(180, "longitude must be between -180 and 180"),
          z
            .number()
            .min(-90, "latitude must be between -90 and 90")
            .max(90, "latitude must be between -90 and 90"),
        ],
        {
          error:
            "location coordinates must be a tuple of [longitude, latitude]",
        },
      ),
    },
    { error: "location is required" },
  ),
  scheduledAt: z.coerce
    .date({ error: "scheduledAt must be a valid date" })
    .refine((d) => d > new Date(), "scheduledAt must be a future date")
    .refine(
      (d) =>
        d.getTime() <=
        Date.now() + MAX_SCHEDULE_DAYS_AHEAD * 24 * 60 * 60 * 1000,
      `scheduledAt must be within ${MAX_SCHEDULE_DAYS_AHEAD} days from now`,
    )
    .optional(),
});
