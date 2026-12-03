import { z } from "zod";

const objectId = (name: string) =>
  z
    .string()
    .regex(/^[a-f\d]{24}$/i, `${name} must be a valid ObjectId`);

    export {objectId};
    export const idParam = z.object({
        id: objectId("id"),
    });
    export const userIdParam = z.object({
        userId: objectId("userId"),
    });