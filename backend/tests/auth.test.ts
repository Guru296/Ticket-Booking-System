import request from "supertest";
import app from "../src/app";
import prisma from "../src/lib/prisma";

describe("Authentication API", () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user, hash the password, and return a JWT without exposing password", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Alice",
        email: "alice@example.com",
        password: "Password@123",
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: "Alice",
        email: "alice@example.com",
        role: "USER",
      });
      expect(res.body.user.password).toBeUndefined();

      const savedUser = await prisma.user.findUnique({
        where: { email: "alice@example.com" },
      });
      expect(savedUser).not.toBeNull();
      expect(savedUser?.password).not.toBe("Password@123");
    });

    it("should always assign USER role even if ADMIN is sent in registration body", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Mallory",
        email: "mallory@example.com",
        password: "Password@123",
        role: "ADMIN",
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe("USER");
    });

    it("should return 409 when registering with an existing email", async () => {
      await request(app).post("/api/auth/register").send({
        name: "Alice",
        email: "alice@example.com",
        password: "Password@123",
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Alice 2",
        email: "alice@example.com",
        password: "Password@456",
      });

      expect(res.status).toBe(409);
      expect(res.body.message).toBeDefined();
    });

    it("should return 400 when password lacks complexity (symbol, number, uppercase)", async () => {
      for (const weak of ["123", "password123", "Password123", "Password@"]) {
        const res = await request(app).post("/api/auth/register").send({
          name: "Alice",
          email: "alice@example.com",
          password: weak,
        });

        expect(res.status).toBe(400);
        expect(res.body.message).toBeDefined();
      }
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/register").send({
        name: "Bob",
        email: "bob@example.com",
        password: "Password@123",
      });
    });

    it("should login with valid credentials and return a JWT", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "bob@example.com",
        password: "Password@123",
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: "Bob",
        email: "bob@example.com",
        role: "USER",
      });
      expect(res.body.user.password).toBeUndefined();
    });

    it("should return 401 for an incorrect password", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "bob@example.com",
        password: "WrongPassword@1",
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBeDefined();
    });

    it("should return 401 for a non-existent email", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "nobody@example.com",
        password: "Password@123",
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBeDefined();
    });

    it("should return 400 when email or password is missing", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "bob@example.com",
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toBeDefined();
    });
  });
});
