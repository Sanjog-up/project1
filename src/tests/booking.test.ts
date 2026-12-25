import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app";
import { Role } from "../types/enum.types";
import { Booking, BookingStatus } from "../models/booking.model";
import { WorkerProfile } from "../models/worker.model";
import { generateJwtToken } from "../utils/jwt.utils";
import { makeUser, makeWorker, makeBooking } from "./helpers";
import { Service } from "../models/services.model";

describe("POST /api/bookings", () => {
const body = {
      serviceType: "plumbing",
      description: "Leaking pipe",
      location: {
        address: "Kathmandu, Nepal",
        coordinates: [85, 27]
      },
    }

    const create = (token:string, data: object) =>
       request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send(data);

    const setup = async() => {
      await Service.create({ name: "Plumbing", slug: "plumbing", price: 500});
      const user = await makeUser("u@test.com", Role.USER);
      return{ user, token: generateJwtToken(user._id)};
    }

    it("creates a booking for user", async() => {
      const { user, token } = await setup();
      const res = await create(token, body);
      expect(res.status).toBe(201);
      expect(res.body.data.serviceType).toBe("plumbing");
      expect(res.body.data.price).toBe(500);
      expect(String(res.body.data.customer)).toBe(String(user._id));
      expect(await Booking.countDocuments({ customer: user._id})).toBe(1);
    });

    it("returns 401 without a token", async() => {
      const res = await request(app).post("/api/bookings").send(body);
      expect(res.status).toBe(401);
    })

    it("forbids a worker from creating a booking", async() => {
      const w = await makeWorker("w@test.com");
      const res = await create(w.token, body);
      expect(res.status).toBe(403)
    });

    it.each([
      ["missing coordinates", { location: { address: "kathmandu"}}, "coordinates"],
      ["longitude out of range", { location: { address: "Kathmnadu", coordinates:[ 200, 27]}}, "longitude"],
      ["missing adddress", {location: { coordinates: [86, 28]}}, "address"],
      [" a past scheduledAt", { scheduledAt: new Date(Date.now() - 60_000).toISOString() }, "scheduledAt"],
      ["an unknown service", {serviceType: "astronaut"}, "Service type"],
    ])("returns 400 for %s", async(_label, override, msg) => {
      const { token } = await setup();
      const res = await create(token, {...body, ...override});
      expect(res.status).toBe(400);
      expect(res.body.message).toContain(msg);
    });

    it("returns 409 if user has 5 active bookings", async() => {
      const { user, token } = await setup();
      for(let i =0; i< 5; i++) await makeBooking(user._id);
      const res = await create(token, body);
      expect(res.status).toBe(409);
    })
  })


describe("PATCH /api/bookings/:id/accept", () => {
  it("lets only 1 worker accept the same booking", async () => {
    const customer = await makeUser("customer@test.com", Role.USER);
    const w1 = await makeWorker("w1@test.com");
    const w2 = await makeWorker("w2@test.com");

    const booking = await Booking.create({
      customer: customer._id,
      serviceType: "plumbing",
      location: {
        type: "Point",
        coordinates: [85, 27],
        address: "Kathmandu, Nepal",
      },
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
    });

    const accept = (token: string) =>
      request(app)
        .patch(`/api/bookings/${booking._id}/accept`)
        .set("Authorization", `Bearer ${token}`);

    const [r1, r2] = await Promise.all([accept(w1.token), accept(w2.token)]);
    expect([r1.status, r2.status].sort()).toEqual([200, 404]);

    const updated = await Booking.findById(booking._id);
    expect(updated!.status).toBe(BookingStatus.Accepted);
    const winner = r1.status === 200 ? w1 : w2;
    expect(String(updated!.worker)).toBe(String(winner.user._id));
  });

  it("blocks a worker who already has 3 active jobs", async () => {
    const customer = await makeUser("customer@test.com", Role.USER);
    const w = await makeWorker("w@test.com");
    for (let i = 0; i < 3; i++) {
      await makeBooking(customer._id, {
        worker: w.user._id,
        status: BookingStatus.Accepted,
      });
    }
    const fourth = await makeBooking(customer._id);

    const res = await request(app)
      .patch(`/api/bookings/${fourth._id}/accept`)
      .set("Authorization", `Bearer ${w.token}`);

    expect(res.status).toBe(409);
  });
});

describe("PATCH /api/bookings/:id/release", () => {
  it("lets a worker release a booking they have accepted", async () => {
    const customer = await makeUser("customer@test.com", Role.USER);
    const w = await makeWorker("w@test.com");
    const booking = await makeBooking(customer._id, {
      worker: w.user._id,
      status: BookingStatus.Accepted,
    });
    const release = () =>
      request(app)
        .patch(`/api/bookings/${booking._id}/release`)
        .set("Authorization", `Bearer ${w.token}`);

    expect((await release()).status).toBe(200);
    expect((await release()).status).toBe(409);

    const updated = await Booking.findById(booking._id);
    expect(updated!.status).toBe(BookingStatus.Requested);
    expect(updated!.worker).toBeUndefined();

    const profile = await WorkerProfile.findOne({ user: w.user._id });
  });
});

describe("PATCH /api/bookings/:id/cancel", () => {
  it("lets a customer cancel their booking", async () => {
    const customer = await makeUser("customer@test.com", Role.USER);
    const w = await makeWorker("w!@gmail.com");
    const booking = await makeBooking(customer._id, {
      worker: w.user._id,
      status: BookingStatus.Accepted,
    });

    const cancel = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set("Authorization", `Bearer ${generateJwtToken(customer._id)}`)
      .send({ reason: "Change of plans" });

    expect(cancel.status).toBe(200);
    const updated = await Booking.findById(booking._id);
    expect(updated!.status).toBe(BookingStatus.Cancelled);
    expect(updated!.cancelledBy).toBe("User");
  });
});
