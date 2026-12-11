import request from "supertest";
import bcrypt from "bcrypt";
import app from "../src/app";
import prisma from "../src/lib/prisma";

describe("Bookings & Add-Seats API", () => {
  let adminToken: string;
  let userToken: string;
  let otherUserToken: string;
  let upcomingEventId: number;
  let pastEventId: number;

  const futureDate = (daysFromNow: number) =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);

  const pastDate = (daysAgo: number) =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const userRes = await request(app).post("/api/auth/register").send({
      name: "User One",
      email: "user1@example.com",
      password: "Password@123",
    });
    userToken = userRes.body.token;

    const otherRes = await request(app).post("/api/auth/register").send({
      name: "User Two",
      email: "user2@example.com",
      password: "Password@123",
    });
    otherUserToken = otherRes.body.token;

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

    const upcoming = await prisma.event.create({
      data: {
        eventCode: "BK-UP-001",
        name: "Live Symphony",
        venue: "Grand Hall",
        category: "concert",
        dateTime: futureDate(5),
        ticketPrice: 50,
        availableSeats: 10,
      },
    });
    upcomingEventId = upcoming.id;

    const past = await prisma.event.create({
      data: {
        eventCode: "BK-PAST-001",
        name: "Old Show",
        venue: "Old Hall",
        category: "theatre",
        dateTime: pastDate(1),
        ticketPrice: 30,
        availableSeats: 20,
      },
    });
    pastEventId = past.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe("POST /api/events/:id/book", () => {
    it("should book tickets, decrease availableSeats, and snapshot totalPrice", async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        eventId: upcomingEventId,
        tickets: 3,
        totalPrice: 150,
        status: "CONFIRMED",
      });
      expect(res.body.bookingTime).toBeDefined();

      const updatedEvent = await prisma.event.findUnique({
        where: { id: upcomingEventId },
      });
      expect(updatedEvent?.availableSeats).toBe(7);

      // Updating ticketPrice later must not alter existing booking's totalPrice
      await prisma.event.update({
        where: { id: upcomingEventId },
        data: { ticketPrice: 100 },
      });
      const bookingInDb = await prisma.booking.findUnique({
        where: { id: res.body.id },
      });
      expect(bookingInDb?.totalPrice).toBe(150);
    });

    it("should reject invalid ticket counts (0, negative, decimal) without changing seats", async () => {
      for (const invalid of [0, -2, 1.5, "two"]) {
        const res = await request(app)
          .post(`/api/events/${upcomingEventId}/book`)
          .set("Authorization", `Bearer ${userToken}`)
          .send({ tickets: invalid });

        expect(res.status).toBe(400);
        expect(res.body.message).toBeDefined();
      }

      const event = await prisma.event.findUnique({
        where: { id: upcomingEventId },
      });
      expect(event?.availableSeats).toBe(10);
    });

    it("should reject booking more tickets than available without changing seats", async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 15 });

      expect(res.status).toBe(409);
      expect(res.body.message).toBeDefined();

      const event = await prisma.event.findUnique({
        where: { id: upcomingEventId },
      });
      expect(event?.availableSeats).toBe(10);
    });

    it("should reject booking a past event", async () => {
      const res = await request(app)
        .post(`/api/events/${pastEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
      expect(res.body.message).toBeDefined();
    });

    it("should prevent overselling under concurrent booking requests", async () => {
      await prisma.event.update({
        where: { id: upcomingEventId },
        data: { availableSeats: 3 },
      });

      const [res1, res2] = await Promise.all([
        request(app)
          .post(`/api/events/${upcomingEventId}/book`)
          .set("Authorization", `Bearer ${userToken}`)
          .send({ tickets: 2 }),
        request(app)
          .post(`/api/events/${upcomingEventId}/book`)
          .set("Authorization", `Bearer ${otherUserToken}`)
          .send({ tickets: 2 }),
      ]);

      const statuses = [res1.status, res2.status].sort((a, b) => a - b);
      expect(statuses).toEqual([201, 409]);

      const event = await prisma.event.findUnique({
        where: { id: upcomingEventId },
      });
      expect(event?.availableSeats).toBe(1);
    });
  });

  describe("POST /api/events/:id/add-seats", () => {
    it("should reject non-admin users with 403", async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(403);
    });

    it("should allow admin to add seats and reject invalid seat counts", async () => {
      const badRes = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(badRes.status).toBe(400);

      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.availableSeats).toBe(60);
    });
  });

  describe("GET /api/bookings/me", () => {
    it("should return only the logged-in user's bookings with event details", async () => {
      await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${otherUserToken}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].tickets).toBe(2);
      expect(res.body[0].event).toMatchObject({
        id: upcomingEventId,
        name: "Live Symphony",
      });
    });
  });

  describe("POST /api/bookings/:id/cancel", () => {
    it("should allow the booking owner to cancel before the event starts and restore seats", async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 4 });
      const bookingId = bookRes.body.id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe("CANCELLED");

      const event = await prisma.event.findUnique({
        where: { id: upcomingEventId },
      });
      expect(event?.availableSeats).toBe(10);

      // Cannot cancel twice
      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(secondCancel.status).toBe(400);
      expect(secondCancel.body.message).toBeDefined();
    });

    it("should reject cancellation by another user with 403", async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      const res = await request(app)
        .post(`/api/bookings/${bookRes.body.id}/cancel`)
        .set("Authorization", `Bearer ${otherUserToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toBeDefined();
    });

    it("should reject cancellation after the event has already started", async () => {
      const user = await prisma.user.findUnique({
        where: { email: "user1@example.com" },
      });
      const booking = await prisma.booking.create({
        data: {
          userId: user!.id,
          eventId: pastEventId,
          tickets: 2,
          totalPrice: 60,
          status: "CONFIRMED",
        },
      });

      const res = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toBeDefined();
    });

    it("should allow partial cancellation of tickets and restore only cancelled seats", async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 5 });
      const bookingId = bookRes.body.id;

      // Cancel 3 out of 5 tickets
      const partialRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(partialRes.status).toBe(200);
      expect(partialRes.body.tickets).toBe(2);
      expect(partialRes.body.totalPrice).toBe(100);
      expect(partialRes.body.status).toBe("CONFIRMED");

      const event = await prisma.event.findUnique({
        where: { id: upcomingEventId },
      });
      expect(event?.availableSeats).toBe(8);

      // Reject cancelling more tickets than remaining
      const tooManyRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 4 });
      expect(tooManyRes.status).toBe(400);
    });
  });
});
