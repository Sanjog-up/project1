import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app";
import { Role } from "../types/enum.types";
import { Booking, BookingStatus } from "../models/booking.model";
import { WorkerProfile } from "../models/worker.model";
import { makeBooking, makeUser, makeWorker } from "./helpers";
import { generateJwtToken } from "../utils/jwt.utils";

const rate = (token: string, body: object) =>
  request(app)
    .post("/api/ratings")
    .set("Authorization", `Bearer ${token}`)
    .send(body);

const setup = async (status = BookingStatus.Completed) => {
  const customer = await makeUser("customer@test.com", Role.USER);
  const w = await makeWorker("w@test.com");
  const booking = await makeBooking(customer._id, {
    worker: w.user._id,
    status,
  });
  return {
    customer,
    w,
    booking,
    customerToken: generateJwtToken(customer._id),
  };
};

describe("POST /api/ratings", () => {
  it("lets a customer rate a completed booking and update the worker's average rating", async () => {
    const { customerToken, w, booking } = await setup();
    const res = await rate(customerToken, {
      bookingId: String(booking._id),
      score: 5,
      comment: "Great service!",
    });
    expect(res.status).toBe(201);
    const profile = await WorkerProfile.findOne({ user: w.user._id });
    expect(profile!.rating).toBe(5);
    expect(profile!.ratingCount).toBe(1);
  });

    it("prevents rating a booking that is not completed", async () => {
      const { customerToken, booking } = await setup(BookingStatus.Accepted);
      const res = await rate(customerToken, {
        bookingId: String(booking._id),
        score: 5,
      });
      expect(res.status).toBe(400);
    });

    it("prevents rating a booking that doesn't belong to the customer", async () => {
        const { w, booking } = await setup();
        const outsider = await makeUser("outsider@test.com", Role.USER);
        const res = await rate(generateJwtToken(outsider._id), {
            bookingId: String(booking._id),
            score: 5,
        });
        expect(res.status).toBe(403);
    });

    it("rejects rating the same booking multiple times", async () => {
        const { customerToken, booking } = await setup();
        const body = {
            bookingId: String(booking._id),
            score: 5,
        };
        expect((await rate(customerToken, body)).status).toBe(201);
        expect((await rate(customerToken, body)).status).toBe(409);
    });

    it.each([
        ["score above 5" , {score: 6}, "score must be"],
        ["non-integer score", { score: 3.5}, "score must be"],
        ["missing score", {}, "score must be"],
        ["invalid bookingId", { bookingId: "abc", score: 2}, "invalid bookingId"]
    ])
    ("returns 400 ofr %s", async(_ll, override, msg) => {
        const { customerToken, booking } = await setup();
        const res = await rate(customerToken, {
            bookingId: String(booking._id),
            score: 5,
            ...override
        });
        expect(res.status).toBe(400);
        expect(res.body.message).toContain(msg);
    });

    it("returns 401 without a valid token", async () => {
        const res = await request(app).post("/api/ratings").send({ score: 5 });
        expect(res.status).toBe(401);
    });
});
