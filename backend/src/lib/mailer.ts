import nodemailer from "nodemailer";

export async function sendResetOtpEmail(to: string, otp: string): Promise<void> {
  const subject = "EventPulse — Your Password Reset OTP";
  const text = `Your password reset OTP is ${otp}. It expires in 10 minutes.`;
  const html = `<p>Your EventPulse password reset OTP is <strong>${otp}</strong>.</p><p>This code expires in 10 minutes.</p>`;

  // Option 1: Google Apps Script Webhook (HTTPS, zero third-party signup)
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL;
  if (webhookUrl) {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to,
        subject,
        text,
        html,
        secret: process.env.EMAIL_WEBHOOK_SECRET || "",
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`Email webhook error (${response.status}): ${errBody}`);
    }
    return;
  }

  // Option 2: Brevo HTTPS API
  const brevoApiKey = process.env.BREVO_API_KEY;
  if (brevoApiKey) {
    const senderEmail = process.env.SMTP_FROM || process.env.SMTP_USER;
    if (!senderEmail) {
      throw new Error("SMTP_FROM environment variable is required with BREVO_API_KEY");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": brevoApiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: "EventPulse", email: senderEmail },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`Brevo API error (${response.status}): ${errBody}`);
    }
    return;
  }

  // Option 3: Standard SMTP (works locally or on hosts allowing outbound 465/587)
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
    subject,
    text,
    html,
  });
}
