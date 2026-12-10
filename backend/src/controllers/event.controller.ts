import { NextFunction, Request, Response } from "express";
import * as eventService from "../services/event.service";
import { AppError } from "../lib/AppError";

function parseIdParam(rawId: string): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }
  return id;
}

export async function createEvent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}

export async function getUpcomingEvents(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const events = await eventService.getUpcomingEvents();
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
}

export async function searchEvents(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const events = await eventService.searchEvents(
      req.query as eventService.SearchEventsQuery
    );
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseIdParam(String(req.params.id));
    const event = await eventService.updateEvent(id, req.body);
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseIdParam(String(req.params.id));
    const result = await eventService.deleteEvent(id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
