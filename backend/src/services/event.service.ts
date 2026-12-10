import prisma from "../lib/prisma";
import { AppError } from "../lib/AppError";
import { Prisma } from "../generated/prisma/client";

interface CreateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string | Date;
  ticketPrice?: number;
  availableSeats?: number;
}

interface UpdateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string | Date;
  ticketPrice?: number;
  availableSeats?: number;
}

export interface SearchEventsQuery {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

function parseValidDate(value: string | Date, fieldName: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(`Invalid ${fieldName}`, 400);
  }
  return date;
}

export async function createEvent(input: CreateEventInput) {
  const eventCode = input.eventCode?.trim();
  const name = input.name?.trim();
  const venue = input.venue?.trim();
  const category = input.category?.trim();

  if (
    !eventCode ||
    !name ||
    !venue ||
    !category ||
    !input.dateTime ||
    typeof input.ticketPrice !== "number" ||
    typeof input.availableSeats !== "number"
  ) {
    throw new AppError("All event fields are required", 400);
  }

  if (input.ticketPrice < 0) {
    throw new AppError("Ticket price cannot be negative", 400);
  }

  if (!Number.isInteger(input.availableSeats) || input.availableSeats < 0) {
    throw new AppError("Available seats must be a non-negative whole number", 400);
  }

  const parsedDate = parseValidDate(input.dateTime, "dateTime");

  const existing = await prisma.event.findUnique({ where: { eventCode } });
  if (existing) {
    throw new AppError("Event code already exists", 409);
  }

  return prisma.event.create({
    data: {
      eventCode,
      name,
      venue,
      category,
      dateTime: parsedDate,
      ticketPrice: input.ticketPrice,
      availableSeats: input.availableSeats,
    },
  });
}

export async function getUpcomingEvents() {
  return prisma.event.findMany({
    where: {
      dateTime: { gt: new Date() },
    },
    orderBy: { dateTime: "asc" },
  });
}

export async function searchEvents(query: SearchEventsQuery) {
  const now = new Date();
  const dateFilter: Prisma.DateTimeFilter = { gt: now };

  if (query.startDate) {
    const start = parseValidDate(query.startDate, "startDate");
    dateFilter.gte = start > now ? start : now;
  }

  if (query.endDate) {
    dateFilter.lte = parseValidDate(query.endDate, "endDate");
  }

  const priceFilter: Prisma.FloatFilter = {};
  if (query.minPrice !== undefined && query.minPrice !== "") {
    const min = Number(query.minPrice);
    if (Number.isNaN(min) || min < 0) {
      throw new AppError("Invalid minPrice", 400);
    }
    priceFilter.gte = min;
  }
  if (query.maxPrice !== undefined && query.maxPrice !== "") {
    const max = Number(query.maxPrice);
    if (Number.isNaN(max) || max < 0) {
      throw new AppError("Invalid maxPrice", 400);
    }
    priceFilter.lte = max;
  }

  const where: Prisma.EventWhereInput = {
    dateTime: dateFilter,
    ...(query.name?.trim() && {
      name: { contains: query.name.trim(), mode: "insensitive" },
    }),
    ...(query.venue?.trim() && {
      venue: { contains: query.venue.trim(), mode: "insensitive" },
    }),
    ...(query.category?.trim() && {
      category: { equals: query.category.trim(), mode: "insensitive" },
    }),
    ...(Object.keys(priceFilter).length > 0 && { ticketPrice: priceFilter }),
  };

  return prisma.event.findMany({
    where,
    orderBy: { dateTime: "asc" },
  });
}

export async function updateEvent(id: number, input: UpdateEventInput) {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Event not found", 404);
  }

  const data: Prisma.EventUpdateInput = {};

  if (input.eventCode !== undefined) {
    const trimmedCode = input.eventCode.trim();
    if (!trimmedCode) {
      throw new AppError("Event code cannot be empty", 400);
    }
    if (trimmedCode !== existing.eventCode) {
      const duplicate = await prisma.event.findUnique({
        where: { eventCode: trimmedCode },
      });
      if (duplicate) {
        throw new AppError("Event code already exists", 409);
      }
    }
    data.eventCode = trimmedCode;
  }

  if (input.name !== undefined) {
    const trimmedName = input.name.trim();
    if (!trimmedName) throw new AppError("Event name cannot be empty", 400);
    data.name = trimmedName;
  }

  if (input.venue !== undefined) {
    const trimmedVenue = input.venue.trim();
    if (!trimmedVenue) throw new AppError("Venue cannot be empty", 400);
    data.venue = trimmedVenue;
  }

  if (input.category !== undefined) {
    const trimmedCategory = input.category.trim();
    if (!trimmedCategory) throw new AppError("Category cannot be empty", 400);
    data.category = trimmedCategory;
  }

  if (input.dateTime !== undefined) {
    data.dateTime = parseValidDate(input.dateTime, "dateTime");
  }

  if (input.ticketPrice !== undefined) {
    if (typeof input.ticketPrice !== "number" || input.ticketPrice < 0) {
      throw new AppError("Ticket price cannot be negative", 400);
    }
    data.ticketPrice = input.ticketPrice;
  }

  if (input.availableSeats !== undefined) {
    if (!Number.isInteger(input.availableSeats) || input.availableSeats < 0) {
      throw new AppError("Available seats must be a non-negative whole number", 400);
    }
    data.availableSeats = input.availableSeats;
  }

  return prisma.event.update({
    where: { id },
    data,
  });
}

export async function deleteEvent(id: number) {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Event not found", 404);
  }

  await prisma.event.delete({ where: { id } });
  return { message: "Event deleted successfully" };
}
