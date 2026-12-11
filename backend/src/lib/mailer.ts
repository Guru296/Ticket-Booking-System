import nodemailer from "nodemailer";

export async function sendResetOtpEmail(to: string, otp: string): Promise<void> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    if (process.env.NODE_ENV !== "test") {
      console.log(
        `\n========================================\n[DEV MAILER] Password Reset OTP\nTo: ${to}\nOTP: ${otp} (expires in 10 minutes)\n========================================\n`
      );
    }
    return;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.SMTP_FROM || user;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject: "EventPulse — Your Password Reset OTP",
    text: `Your password reset OTP is ${otp}. It expires in 10 minutes.`,
    html: `<p>Your EventPulse password reset OTP is <strong>${otp}</strong>.</p><p>This code expires in 10 minutes.</p>`,
  });
}
