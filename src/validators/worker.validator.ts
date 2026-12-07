import { beWorker } from './../controllers/auth.controller';
import { z } from "zod";

export const availablitySchema = z.object({
    isAvailable: z.boolean({ error: "isAvailable must be a boolean" }),
});

const jsonField = (name:string) => 
    z.preprocess((v) => {
        if (typeof v !== "string") return v;
            try {
                return JSON.parse(v);
            } catch {
                return undefined;
            }
    }, z.unknown().refine((v)=> v!== undefined, `${name} must be a valid JSON`));    

const num = (name: string, fallback: number) => z.preprocess(
    (v) => (v === undefined || v === "" ? fallback : Number(v)),
    z
    .number({ error: `${name} must be a number` })
    .finite(`${name} must be a finite number` )
    .min(0, `${name} must be greater than or equal to 0`),
);

export const beWorkerSchema = z.object({
    skills: jsonField("skills").pipe(
        z
        .array(z.string().trim().min(1), {error: "skills must be an array of non-empty strings"})
        .min(1, "skills must contain at least one skill"),
    ),
    location: jsonField("location").pipe(
        z.object(
            {
                coordinates: z.tuple([
                    z.number().min(-180, "longitude must be greater than or equal to -180").max(180, "longitude must be less than or equal to 180"),
                    z.number().min(-90, "latitude must be greater than or equal to -90").max(90, "latitude must be less than or equal to 90"),
                ],
                { error: "coordinates must be a tuple of [longitude, latitude]" }),
            },
            { error: "location must be provided with coordinates[lng, lat]" }
        ),
    ),
    bio: z
    .string({ error: "bio must be a string & must be 25 characters long" })
    .trim()
    .min(25, "bio must be at least 25 characters long"),
    experience: num("experience", 0),
    hourlyRate: num("hourlyRate", 0),
    serviceRadiusKm: num("serviceRadiusKm", 10),
});