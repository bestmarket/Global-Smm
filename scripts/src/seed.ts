import bcrypt from "bcryptjs";
import { db, adminUsersTable, platformsTable, gatewaysTable } from "@workspace/db";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Admin user
  const existing = await db.select().from(adminUsersTable).where(eq(adminUsersTable.email, "admin@growthpulse.io"));
  if (existing.length === 0) {
    const passwordHash = await bcrypt.hash("admin123", 12);
    await db.insert(adminUsersTable).values({ email: "admin@growthpulse.io", passwordHash });
    console.log("Created admin user: admin@growthpulse.io / admin123");
  } else {
    console.log("Admin user already exists");
  }

  // Platforms
  const platformData = [
    { slug: "instagram", displayName: "Instagram", iconSvgPath: null },
    { slug: "youtube", displayName: "YouTube", iconSvgPath: null },
    { slug: "tiktok", displayName: "TikTok", iconSvgPath: null },
    { slug: "twitter", displayName: "X / Twitter", iconSvgPath: null },
    { slug: "facebook", displayName: "Facebook", iconSvgPath: null },
    { slug: "linkedin", displayName: "LinkedIn", iconSvgPath: null },
    { slug: "pinterest", displayName: "Pinterest", iconSvgPath: null },
    { slug: "snapchat", displayName: "Snapchat", iconSvgPath: null },
    { slug: "twitch", displayName: "Twitch", iconSvgPath: null },
    { slug: "telegram", displayName: "Telegram", iconSvgPath: null },
    { slug: "threads", displayName: "Threads", iconSvgPath: null },
    { slug: "spotify", displayName: "Spotify", iconSvgPath: null },
  ];

  for (const platform of platformData) {
    const existing = await db.select().from(platformsTable).where(eq(platformsTable.slug, platform.slug));
    if (existing.length === 0) {
      await db.insert(platformsTable).values(platform);
      console.log(`Created platform: ${platform.displayName}`);
    }
  }

  // Gateway placeholders
  const gatewayData = [
    { gatewayName: "paddle", isEnabled: false },
    { gatewayName: "paystack", isEnabled: false },
    { gatewayName: "flutterwave", isEnabled: false },
    { gatewayName: "nowpayments", isEnabled: false },
  ];

  for (const gateway of gatewayData) {
    const existing = await db.select().from(gatewaysTable).where(eq(gatewaysTable.gatewayName, gateway.gatewayName));
    if (existing.length === 0) {
      await db.insert(gatewaysTable).values(gateway);
      console.log(`Created gateway: ${gateway.gatewayName}`);
    }
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
