import request from "supertest";
import bcrypt from "bcrypt";
import app from "../src/app";
import prisma from "../src/lib/prisma";

describe("Events API", () => {
  let adminToken: string;
  let userToken: string;

  const futureDate = (daysFromNow: number) =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();

  const pastDate = (daysAgo: number) =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    // Create a normal USER via register
    const userRes = await request(app).post("/api/auth/register").send({
      name: "Regular User",
      email: "user@example.com",
      password: "Password@123",
    });
    userToken = userRes.body.token;

    // Create an ADMIN directly in DB, then login to get JWT
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await prisma.user.create({
      data: {
        name: "Admin User",
        email: "admin@example.com",
        password: hashedPassword,
        role: "ADMIN",
      },
    });
    const adminRes = await request(app).post("/api/auth/login").send({
      email: "admin@example.com",
      password: "admin123",
    });
    adminToken = adminRes.body.token;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe("POST /api/events", () => {
    const validEvent = () => ({
      eventCode: "CONCERT-001",
      name: "Rock Night",
      venue: "National Stadium",
      category: "concert",
      dateTime: futureDate(5),
      ticketPrice: 49.99,
      availableSeats: 100,
    });

    it("should reject unauthenticated requests with 401", async () => {
      const res = await request(app).post("/api/events").send(validEvent());
      expect(res.status).toBe(401);
    });

    it("should reject non-admin users with 403", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validEvent());

      expect(res.status).toBe(403);
    });

    it("should allow an admin to create a new event", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validEvent());

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        eventCode: "CONCERT-001",
        name: "Rock Night",
        venue: "National Stadium",
        category: "concert",
        ticketPrice: 49.99,
        availableSeats: 100,
      });
      expect(res.body.id).toEqual(expect.any(Number));
    });

    it("should reject duplicate eventCode with 409", async () => {
      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validEvent());

      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...validEvent(), name: "Different Name" });

      expect(res.status).toBe(409);
      expect(res.body.message).toBeDefined();
    });

    it("should reject invalid event data (negative price or seats) with 400", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...validEvent(), ticketPrice: -10, availableSeats: -5 });

      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/events", () => {
    it("should reject unauthenticated requests with 401", async () => {
      const res = await request(app).get("/api/events");
      expect(res.status).toBe(401);
    });

    it("should return only upcoming events sorted by dateTime", async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: "PAST-001",
            name: "Past Concert",
            venue: "Old Hall",
            category: "concert",
            dateTime: new Date(pastDate(2)),
            ticketPrice: 30,
            availableSeats: 50,
          },
          {
            eventCode: "UP-002",
            name: "Later Conference",
            venue: "Tech Hub",
            category: "conference",
            dateTime: new Date(futureDate(10)),
            ticketPrice: 120,
            availableSeats: 200,
          },
          {
            eventCode: "UP-001",
            name: "Soon Sports",
            venue: "City Arena",
            category: "sports",
            dateTime: new Date(futureDate(2)),
            ticketPrice: 60,
            availableSeats: 80,
          },
        ],
      });

      const res = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].eventCode).toBe("UP-001");
      expect(res.body[1].eventCode).toBe("UP-002");
    });
  });

  describe("GET /api/events/search", () => {
    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: "S-001",
            name: "Jazz Evening",
            venue: "Blue Note",
            category: "concert",
            dateTime: new Date(futureDate(3)),
            ticketPrice: 40,
            availableSeats: 50,
          },
          {
            eventCode: "S-002",
            name: "AI Summit",
            venue: "Convention Center",
            category: "conference",
            dateTime: new Date(futureDate(8)),
            ticketPrice: 150,
            availableSeats: 300,
          },
          {
            eventCode: "S-003",
            name: "Champions Final",
            venue: "National Stadium",
            category: "sports",
            dateTime: new Date(futureDate(15)),
            ticketPrice: 80,
            availableSeats: 500,
          },
        ],
      });
    });

    it("should filter by name, venue, and category", async () => {
      const byName = await request(app)
        .get("/api/events/search?name=jazz")
        .set("Authorization", `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body).toHaveLength(1);
      expect(byName.body[0].eventCode).toBe("S-001");

      const byVenue = await request(app)
        .get("/api/events/search?venue=stadium")
        .set("Authorization", `Bearer ${userToken}`);
      expect(byVenue.status).toBe(200);
      expect(byVenue.body).toHaveLength(1);
      expect(byVenue.body[0].eventCode).toBe("S-003");

      const byCategory = await request(app)
        .get("/api/events/search?category=conference")
        .set("Authorization", `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body).toHaveLength(1);
      expect(byCategory.body[0].eventCode).toBe("S-002");
    });

    it("should filter by price range and date range", async () => {
      const byPrice = await request(app)
        .get("/api/events/search?minPrice=50&maxPrice=100")
        .set("Authorization", `Bearer ${userToken}`);
      expect(byPrice.status).toBe(200);
      expect(byPrice.body).toHaveLength(1);
      expect(byPrice.body[0].eventCode).toBe("S-003");

      const byDate = await request(app)
        .get(
          `/api/events/search?startDate=${encodeURIComponent(futureDate(2))}&endDate=${encodeURIComponent(futureDate(10))}`
        )
        .set("Authorization", `Bearer ${userToken}`);
      expect(byDate.status).toBe(200);
      expect(byDate.body).toHaveLength(2);
    });
  });

  describe("PUT /api/events/:id", () => {
    it("should allow admin to update event details and keep same eventCode", async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: "UPD-001",
          name: "Old Title",
          venue: "Old Venue",
          category: "theatre",
          dateTime: new Date(futureDate(5)),
          ticketPrice: 25,
          availableSeats: 40,
        },
      });

      const res = await request(app)
        .put(`/api/events/${event.id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "UPD-001",
          name: "New Title",
          ticketPrice: 35,
        });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe("New Title");
      expect(res.body.ticketPrice).toBe(35);
    });

    it("should reject updating eventCode to one used by another event with 409", async () => {
      await prisma.event.create({
        data: {
          eventCode: "EXISTING-001",
          name: "Event A",
          venue: "Venue A",
          category: "concert",
          dateTime: new Date(futureDate(4)),
          ticketPrice: 50,
          availableSeats: 100,
        },
      });
      const eventB = await prisma.event.create({
        data: {
          eventCode: "EXISTING-002",
          name: "Event B",
          venue: "Venue B",
          category: "concert",
          dateTime: new Date(futureDate(6)),
          ticketPrice: 50,
          availableSeats: 100,
        },
      });

      const res = await request(app)
        .put(`/api/events/${eventB.id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ eventCode: "EXISTING-001" });

      expect(res.status).toBe(409);
    });

    it("should reject non-admin update with 403 and missing event with 404", async () => {
      const userRes = await request(app)
        .put("/api/events/99999")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ name: "Hack" });
      expect(userRes.status).toBe(403);

      const adminRes = await request(app)
        .put("/api/events/99999")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Missing" });
      expect(adminRes.status).toBe(404);
    });
  });

  describe("DELETE /api/events/:id", () => {
    it("should reject non-admin with 403 and allow admin to delete an event", async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: "DEL-001",
          name: "To Delete",
          venue: "Hall",
          category: "sports",
          dateTime: new Date(futureDate(5)),
          ticketPrice: 20,
          availableSeats: 10,
        },
      });

      const forbiddenRes = await request(app)
        .delete(`/api/events/${event.id}`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(forbiddenRes.status).toBe(403);

      const deleteRes = await request(app)
        .delete(`/api/events/${event.id}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(deleteRes.status).toBe(200);

      const found = await prisma.event.findUnique({ where: { id: event.id } });
      expect(found).toBeNull();
    });

    it("should return 404 when deleting a non-existent event", async () => {
      const res = await request(app)
        .delete("/api/events/99999")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toBeDefined();
    });
  });
});
