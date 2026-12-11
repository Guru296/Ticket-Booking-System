import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import prisma from "../lib/prisma";
import { AppError } from "../lib/AppError";
import { validatePasswordComplexity } from "../lib/validation";
import { sendResetOtpEmail } from "../lib/mailer";

const SALT_ROUNDS = 10;
const OTP_EXPIRY_MINUTES = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegisterInput {
  name?: string;
  email?: string;
  password?: string;
}

interface LoginInput {
  email?: string;
  password?: string;
}

interface ResetPasswordInput {
  email?: string;
  otp?: string;
  newPassword?: string;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not set");
  }
  return secret;
}

function signToken(userId: number, role: string): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"];
  return jwt.sign({ userId, role }, getJwtSecret(), { expiresIn });
}

export async function registerUser(input: RegisterInput) {
  const name = input.name?.trim();
  const email = input.email?.trim().toLowerCase();

  if (!name || !email || !EMAIL_REGEX.test(email)) {
    throw new AppError("Valid name and email are required", 400);
  }

  const password = validatePasswordComplexity(input.password);

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: "USER",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  const token = signToken(user.id, user.role);
  return { token, user };
}

export async function loginUser(input: LoginInput) {
  const email = input.email?.trim().toLowerCase();
  const password = input.password;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user.id, user.role);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function requestPasswordReset(emailInput?: string) {
  const email = emailInput?.trim().toLowerCase();
  if (!email || !EMAIL_REGEX.test(email)) {
    throw new AppError("Valid email is required", 400);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    const activeOtp = await prisma.passwordResetOtp.findFirst({
      where: {
        userId: user.id,
        used: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (activeOtp) {
      return {
        message:
          "An active reset OTP has already been sent. Please use it or wait for it to expire.",
      };
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, SALT_ROUNDS);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.passwordResetOtp.create({
      data: {
        userId: user.id,
        otpHash,
        expiresAt,
      },
    });

    await sendResetOtpEmail(email, otp);
  }

  return {
    message: "If an account exists for this email, a reset OTP has been sent.",
  };
}

export async function verifyResetOtp(input: { email?: string; otp?: string }) {
  const email = input.email?.trim().toLowerCase();
  const otp = input.otp?.trim();

  if (!email || !EMAIL_REGEX.test(email) || !otp) {
    throw new AppError("Email and OTP are required", 400);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError("Invalid or expired OTP", 400);
  }

  const otpRecord = await prisma.passwordResetOtp.findFirst({
    where: {
      userId: user.id,
      used: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otpRecord || !(await bcrypt.compare(otp, otpRecord.otpHash))) {
    throw new AppError("Invalid or expired OTP", 400);
  }

  return { message: "OTP verified. You can now set a new password." };
}

export async function resetPassword(input: ResetPasswordInput) {
  const email = input.email?.trim().toLowerCase();
  const otp = input.otp?.trim();

  if (!email || !EMAIL_REGEX.test(email) || !otp) {
    throw new AppError("Email, OTP, and new password are required", 400);
  }

  const newPassword = validatePasswordComplexity(input.newPassword);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError("Invalid or expired OTP", 400);
  }

  const otpRecord = await prisma.passwordResetOtp.findFirst({
    where: {
      userId: user.id,
      used: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otpRecord || !(await bcrypt.compare(otp, otpRecord.otpHash))) {
    throw new AppError("Invalid or expired OTP", 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    await tx.passwordResetOtp.update({
      where: { id: otpRecord.id },
      data: { used: true },
    });
  });

  return { message: "Password reset successful. You can now sign in." };
}
