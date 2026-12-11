import { AppError } from "./AppError";

export function parseIdParam(rawId: unknown, label = "resource"): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label} ID`, 400);
  }
  return id;
}

export function validatePasswordComplexity(password: unknown): string {
  if (typeof password !== "string") {
    throw new AppError("Password is required", 400);
  }

  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (!hasMinLength || !hasUpper || !hasLower || !hasNumber || !hasSymbol) {
    throw new AppError(
      "Password must be at least 8 characters and include uppercase, lowercase, number, and symbol",
      400
    );
  }

  return password;
}
