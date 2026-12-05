import { z } from "zod";
import { objectId } from "./common.validate";

const scoreMsg = "score must be a number between 1 and 5";

export const createRatingSchema = z.object({
    bookingId: objectId("bookingId"),
    score: z.number({ error: scoreMsg }).int(scoreMsg).min(1, scoreMsg).max(5, scoreMsg),
    comment: z.string().trim().max(300, "comment must be at most 300 characters").optional(),
});