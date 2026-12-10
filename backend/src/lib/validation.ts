import { AppError } from "./AppError";

export function parseIdParam(rawId: unknown, label = "resource"): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label} ID`, 400);
  }
  return id;
}
