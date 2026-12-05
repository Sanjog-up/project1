import express from "express";
import {
  createBooking,
  acceptBooking,
  getAllBookings,
  getAvailableBookings,
  getBookingById,
  markEnRoute,
  startWork,
  cancelBooking,
  completeBooking,
  releaseBooking,
  markPaid,
} from "../controllers/booking.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { Role } from "../types/enum.types";
import { createBookingSchema } from "../validators/booking.validator";
import { validate } from "../validators/validate.middleware";

const router = express.Router();

//! create booking (user)
router.post("/", authenticate([Role.USER]), validate(createBookingSchema), createBooking);

//! accept booking
router.patch("/:id/accept", authenticate([Role.WORKER]), acceptBooking);

//! get all bookings for client and worker
router.get("/", authenticate([Role.USER, Role.WORKER]), getAllBookings);

//! get available bookings for workers
router.get("/available", authenticate([Role.WORKER]), getAvailableBookings);

//! get booking by ID
router.get("/:id", authenticate([Role.USER, Role.WORKER]), getBookingById);

//! mark booking as en route
router.patch("/:id/en-route", authenticate([Role.WORKER]), markEnRoute);

//! start work on booking
router.patch("/:id/start", authenticate([Role.WORKER]), startWork);

//! cancel booking
router.patch("/:id/cancel", authenticate([Role.USER]), cancelBooking);

//! complete booking
router.patch("/:id/complete", authenticate([Role.WORKER]), completeBooking);

//! Mark paid
router.patch("/:id/mark-paid", authenticate([Role.WORKER]), markPaid);

//! release booking
router.patch("/:id/release", authenticate([Role.WORKER]), releaseBooking);

export default router;
