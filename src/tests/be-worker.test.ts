import { describe, it, expect, vi, test } from "vitest";
import request from "supertest";
import app from "../app";
import { Role } from "../types/enum.types";
import User from "../models/user.models";
import { Service } from "../models/services.model";
import { generateJwtToken } from "../utils/jwt.utils";
import { WorkerProfile } from "../models/worker.model";
import { makeUser } from "./helpers";

vi.mock("../utils/cloudinary.utils", () => ({
    sendFileToCloudinary: vi.fn(async (file: {path: string}) => {
        const { rm } = await import("fs/promises");
        await rm(file.path, {force: true}); //multer saves in uploads/
        return { public_id: "fake-id", path: "https://example.com/x.jpg", format: "jpg" };
    }),
    deleteFileFromCloudinary: vi.fn(),
}));

const jpg = { filename: "doc.jpg", contentType: "image/jpeg"};

const send = (token:string, opts: { bio?: string; skills?: string; front?: boolean, back?: boolean} ={}) => {
    const req = request(app)
        .post("/api/auth/be-worker")
        .set("Authorization", `Bearer ${token}`)
        .field("bio", opts.bio ?? "Experienced plumber with many years of work")
        .field("skills", opts.skills ?? JSON.stringify(["plumbing"]))
        .field("location", JSON.stringify({ type: "Point", coordinates: [85, 27] }));
    if (opts.front !== false) req.attach("citizenship_front", Buffer.from("x"), jpg);
    if (opts.back !== false) req.attach("citizenship_back", Buffer.from("x"), jpg);
    return req;
};

const setup = async() => {
    await Service.create({ name: "Plumbing", slug: "plumbing", price: 500});
    const user = await makeUser("u@test.com", Role.USER);
    return { user, token: generateJwtToken(user._id)}
};

describe("POST /api/auth/be-worker", () => {
    it("registers a worker and promotes the user's role", async()=> {
        const { user, token } = await setup();
        const res = await send(token);
        expect(res.status).toBe(201);
        expect((await User.findById(user._id))!.role).toBe(Role.WORKER);
        expect(await WorkerProfile.countDocuments({ user: user._id})).toBe(1);
    })

    it("returns 400 for a too-short bio", async() => {
        const { token } = await setup();
        const res = await send(token, { bio: "too-short"});
        expect(res.status).toBe(400);
        expect(res.body.message).toContain("bio");
    });

    it("returns 400 when skills isnt valid JSON", async() => {
        const { token } =await setup();
        const res = await send(token, { skills: "123" });
        expect(res.status).toBe(400);
        expect(res.body.message).toContain("skills");
    });

    it("returns 400 when citizenship back is missing", async() => {
        const { token } = await setup();
        const res = await send(token, {back: false})
        expect(res.status).toBe(400);
        expect(res.body.message).toContain("front & back");
    });

    it("returns 400 for a skill that doesnt exist", async() => {
        const { token } = await setup();
        const res = await send(token, { skills: JSON.stringify(["astronaut"])});
        expect(res.status).toBe(400);
    });

    it("forbids someone who is already a worker", async()=> {
        const w = await makeUser("w@test.com", Role.WORKER);
        const res = await send(generateJwtToken(w._id));
        expect(res.status).toBe(403)
    })
})