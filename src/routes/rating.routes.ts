import express from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { Role } from "../types/enum.types";
import {
  createRating,
  getRatingsForUser,
} from "../controllers/rating.controller";
import { validate, validateParams } from "../validators/validate.middleware";
import { createRatingSchema } from "../validators/rating.validator";
import { userIdParam } from "../validators/common.validate";

const router = express.Router();

router.post("/", authenticate([Role.USER, Role.WORKER]), validate(createRatingSchema), createRating);

router.get("/user/:userId", authenticate(), validateParams(userIdParam), getRatingsForUser);

export default router;
