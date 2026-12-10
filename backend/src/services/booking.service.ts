import prisma from "../lib/prisma";
import { AppError } from "../lib/AppError";

export async function bookTickets(
  userId: number,
  eventId: number,
  tickets: unknown
) {
  if (typeof tickets !== "number" || !Number.isInteger(tickets) || tickets < 1) {
    throw new AppError("Ticket count must be a whole number of at least 1", 400);
  }

  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new AppError("Event not found", 404);
    }

    if (event.dateTime <= new Date()) {
      throw new AppError("Cannot book tickets for a past event", 400);
    }

    // Atomic conditional update prevents overselling under concurrent requests
    const updated = await tx.event.updateMany({
      where: {
        id: eventId,
        availableSeats: { gte: tickets },
        dateTime: { gt: new Date() },
      },
      data: {
        availableSeats: { decrement: tickets },
      },
    });

    if (updated.count === 0) {
      throw new AppError("Not enough seats available", 409);
    }

    const totalPrice = Math.round(event.ticketPrice * tickets * 100) / 100;

    return tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice,
        status: "CONFIRMED",
      },
    });
  });
}

export async function addSeats(eventId: number, seats: unknown) {
  if (typeof seats !== "number" || !Number.isInteger(seats) || seats < 1) {
    throw new AppError("Seats to add must be a whole number of at least 1", 400);
  }

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return prisma.event.update({
    where: { id: eventId },
    data: {
      availableSeats: { increment: seats },
    },
  });
}

export async function getMyBookings(userId: number) {
  return prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookingTime: "desc" },
  });
}

export async function cancelBooking(userId: number, bookingId: number) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new AppError("Booking not found", 404);
    }

    if (booking.userId !== userId) {
      throw new AppError("You can only cancel your own bookings", 403);
    }

    if (booking.event.dateTime <= new Date()) {
      throw new AppError("Cannot cancel a booking after the event has started", 400);
    }

    // Atomic conditional status update prevents double cancellation
    const updated = await tx.booking.updateMany({
      where: {
        id: bookingId,
        status: "CONFIRMED",
      },
      data: {
        status: "CANCELLED",
      },
    });

    if (updated.count === 0) {
      throw new AppError("Booking is already cancelled", 400);
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: {
        availableSeats: { increment: booking.tickets },
      },
    });

    return tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });
  });
}
