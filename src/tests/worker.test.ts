import { setAvailability } from './../controllers/worker.controller';
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app";
import { Role } from "../types/enum.types";
import { makeUser, makeWorker } from "./helpers";
import { WorkerProfile } from "../models/worker.model";
import { generateJwtToken } from "../utils/jwt.utils";

const auth = (token: string) => ({Authorization: `Bearer ${token}`});

describe("PATCH /api/workers/availability", () => {
    it("lets a worker switch availability off", async()=> {
        const w = await makeWorker("w@test.com");
        const res = await request(app).patch("/api/workers/availability").set(auth(w.token)).send({ isAvailable: false});
        expect(res.status).toBe(200);
        expect((await WorkerProfile.findOne({ user: w.user._id}))!.isAvailable).toBe(false);
    })

    it("forbids a normal user", async() => {
        const u = await makeUser("u@test.com", Role.USER);
        const res = await request(app).patch("/api/workers/availability").set(auth(generateJwtToken(u._id))).send({ isAvailable: true});
        expect(res.status).toBe(403);
    })

    it("returns 400 if isAvailable isnt boolean", async()=> {
        const w = await makeWorker("W@test.com");
        const res = await request(app).patch("/api/workers/availability").set(auth(w.token)).send({ isAvailable: "yes"});
        expect(res.status).toBe(400);
        expect(res.body.message).toContain("isAvailable must be a boolean");
    })
});

describe("PATCH /api/workers/:id/verify", () => {
    it("lets an admin verify a pending worker", async() => {
        const admin = await makeUser("asmin@test.com", Role.ADMIN);
        const w = await makeWorker("w@test.com", { isVerified: false});
        const profile = await WorkerProfile.findOne({ user: w.user._id });
        const res = await request(app).patch(`/api/workers/${profile!._id}/verify`).set(auth(generateJwtToken(admin._id)));
        expect(res.status).toBe(200);
        expect((await WorkerProfile.findById(profile!._id))!.isVerified).toBe(true)
    });

    it("returns 400 for an invalid id", async() => {
        const admin = await makeUser("admin@test", Role.ADMIN);
        const res = await request(app).patch("/api/workers/abc/verify").set(auth(generateJwtToken(admin._id)));
        expect(res.status).toBe(400);
    })

    it("forbids a non-admin", async() => {
        const w = await makeWorker("W@test.com");
        const res = await request(app).patch("/api/workers/507f1f77bcf86cd799439011/verify").set(auth(w.token));
        expect(res.status).toBe(403);
    })
})