import { NextFunction, Request, Response } from "express";
import * as bookingService from "../services/booking.service";
import { parseIdParam } from "../lib/validation";

export async function bookTickets(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const eventId = parseIdParam(String(req.params.id), "event");
    const booking = await bookingService.bookTickets(
      req.user!.userId,
      eventId,
      req.body?.tickets
    );
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
}

export async function addSeats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const eventId = parseIdParam(String(req.params.id), "event");
    const event = await bookingService.addSeats(eventId, req.body?.seats);
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
}

export async function getMyBookings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bookings = await bookingService.getMyBookings(req.user!.userId);
    res.status(200).json(bookings);
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bookingId = parseIdParam(String(req.params.id), "booking");
    const booking = await bookingService.cancelBooking(
      req.user!.userId,
      bookingId,
      req.body?.tickets
    );
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}
