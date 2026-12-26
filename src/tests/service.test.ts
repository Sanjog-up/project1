import { describe, it, expect } from "vitest";
import request from "supertest";    
import User from "../models/user.models";
import app from "../app";
import {Role} from "../types/enum.types";
import {generateJwtToken} from "../utils/jwt.utils";
import { Service } from "../models/services.model";

const tokenFor = async(email: string, role: Role) => { 
    const u = await User.create({
        full_name: "Test User",
        email,
        password: "password",
        role
    });
    return generateJwtToken(u._id);
}

const create = (token: string, body: object) => 
    request(app).post("/api/services").set("Authorization", `Bearer ${token}`).send(body);

describe("POST /api/services", () => {
    it("should create a new service", async () => {
        const res = await create(await tokenFor("admin@example.com", Role.ADMIN), {
            name: "Test Service",
            price: 100
        });
        expect(res.status).toBe(201);
        expect(res.body.data.slug).toBe("test-service");
    });

    it("forbids a normal user to create a service", async () => {
        const res = await create(await tokenFor("u@gmail.com", Role.USER), {
            name: "Test Service",
            price: 100
        });
        expect(res.status).toBe(403);
    });

    it.each([
        ["missing name", { price: 100 }, "name is required"],
        ["missing price", { name: "Test Service" }, "price must be a number"],
        ["invalid price", { name: "Test Service", price: -10 }, "price must be greater than or equal to 1(NPR)"],
    ])("should return 400 for %s", async (_desc, body, expectedMessage) => {
        const res = await create(await tokenFor("a@test.com", Role.ADMIN), body);  
        expect(res.status).toBe(400);
        expect(res.body.message).toContain(expectedMessage);
    });

    it("rejects duplicate service name", async () => {
        const token = await tokenFor("admin@test.com", Role.ADMIN);
        await create(token, { name: "Duplicate Service", price: 100 });
        expect((await create(token, { name: "Duplicate Service", price: 200 })).status).toBe(400);
    });
})

describe("GET /api/services", () => {
    it("lists active services without a token", async() => {
     await Service.create({ name: "Plumbing", slug: "plumbing", price: 400});
        const res = await request(app).get("/api/services");
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(1);
        expect(res.body.data[0].slug).toBe("plumbing");
    })

    it("hides any inactive services", async()=> {
        await Service.create({ name: "Leakage", slug: "leakage", price: 400, isActive: false});
        const res = await request(app).get("/api/services");
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(0);
    })
})
