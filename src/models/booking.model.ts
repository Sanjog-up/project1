import { Schema, model, Types, Document } from "mongoose";

export enum BookingStatus {
  Requested = "Requested",
  Accepted = "Accepted",
  EnRoute = "EnRoute",
  InProgress = "InProgress",
  Completed = "Completed",
  Cancelled = "Cancelled",
  Expired = "Expired",
}

export interface IBooking extends Document {
  customer: Types.ObjectId;
  worker?: Types.ObjectId;
  serviceType: string;
  description?: string;
  status: BookingStatus;
  location: {
    type: "Point";
    address: string;
    coordinates: [number, number]; // [lng, lat]
  };
  scheduledAt?: Date;
  price?: number;
  completedAt?: Date;
  cancelledBy?: "User" | "Worker";
  cancellationReason?: string;
  paymentStatus: "Pending" | "Paid" | "Refunded";
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  cancelledAt?: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    worker: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    serviceType: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.Requested,
    },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coords: number[]) => coords.length === 2,
          message: "Coordinates must be an array of two numbers [lng, lat]",
        },
      },
      address: { type: String, required: true },
    },
    scheduledAt: { type: Date },
    completedAt: { type: Date },
    cancelledBy: {
      type: String,
      enum: ["User", "Worker"],
    },
    cancelledAt: { type: Date },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: [300, "Cancellation reason cannot exceed 300 characters"],
    },
    price: { type: Number, min: [0, "Price cannot be negative"] },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Refunded"],
      default: "Pending",
    },
    paidAt: { type: Date },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

bookingSchema.index({ location: "2dsphere" });
bookingSchema.index({ customer: 1, status: 1 });
bookingSchema.index({ worker: 1, status: 1 });
bookingSchema.index({ status: 1, expiresAt: 1 });
bookingSchema.index({ customer: 1, createdAt: -1 });
bookingSchema.index({ worker: 1, createdAt: -1 });

export const Booking = model<IBooking>("Booking", bookingSchema);
