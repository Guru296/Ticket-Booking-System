import { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/AppError";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  console.error("Unexpected error:", err);
  res.status(500).json({ message: "Internal server error" });
}
