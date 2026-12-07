import express from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { Only_Admins, Role } from "../types/enum.types";
import {
  getWorkerDocuments,
  listPendingWorkers,
  setAvailability,
  verifyWorker,
} from "../controllers/worker.controller";
import { validate, validateParams } from "../validators/validate.middleware";
import { availablitySchema } from "../validators/worker.validator";
import { idParam } from "../validators/common.validate";


const router = express.Router();

router.patch("/availability", authenticate([Role.WORKER]), validate(availablitySchema), setAvailability);

router.get("/pending", authenticate(Only_Admins), listPendingWorkers);

router.get("/:id/documents", authenticate(Only_Admins), validateParams(idParam), getWorkerDocuments);

router.patch("/:id/verify", authenticate(Only_Admins), validateParams(idParam), verifyWorker);

export default router;
