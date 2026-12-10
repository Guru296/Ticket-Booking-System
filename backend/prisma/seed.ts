import bcrypt from "bcrypt";
import prisma from "../src/lib/prisma";

async function main() {
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const userPassword = await bcrypt.hash("User@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@eventbook.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@eventbook.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@eventbook.com" },
    update: {},
    create: {
      name: "Demo User",
      email: "user@eventbook.com",
      password: userPassword,
      role: "USER",
    },
  });

  const futureDate = (daysFromNow: number) =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);

  const sampleEvents = [
    {
      eventCode: "EVT-CON-101",
      name: "Midnight Symphony Live",
      venue: "Royal Opera Arena",
      category: "concert",
      dateTime: futureDate(7),
      ticketPrice: 75,
      availableSeats: 120,
    },
    {
      eventCode: "EVT-CONF-202",
      name: "Cloud & AI Builders Summit",
      venue: "Tech Convention Center",
      category: "conference",
      dateTime: futureDate(14),
      ticketPrice: 149,
      availableSeats: 250,
    },
    {
      eventCode: "EVT-SPT-303",
      name: "City Derby Finals",
      venue: "National Stadium",
      category: "sports",
      dateTime: futureDate(21),
      ticketPrice: 60,
      availableSeats: 500,
    },
    {
      eventCode: "EVT-THT-404",
      name: "The Glass Menagerie",
      venue: "Grand Playhouse",
      category: "theatre",
      dateTime: futureDate(10),
      ticketPrice: 45,
      availableSeats: 80,
    },
  ];

  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }

  console.log("Seed completed:", { admin: admin.email, user: user.email });
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
