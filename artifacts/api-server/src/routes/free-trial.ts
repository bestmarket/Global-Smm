import { Router, type IRouter } from "express";
import { eq, or, and } from "drizzle-orm";
import { db, freeTrialsTable } from "@workspace/db";
import { createHash } from "crypto";

const router: IRouter = Router();

router.post("/free-trial", async (req, res): Promise<void> => {
  const { username, platform, email } = req.body as { username?: string; platform?: string; email?: string };

  if (!username || !platform) {
    res.status(400).json({ error: "username and platform are required" });
    return;
  }

  const ipAddress =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown";

  const sessionData = `${ipAddress}:${req.headers["user-agent"]}`;
  const sessionHash = createHash("sha256").update(sessionData).digest("hex");

  // Check for abuse: same username, same IP, or same session hash
  const existing = await db.select().from(freeTrialsTable).where(
    or(
      and(eq(freeTrialsTable.username, username.toLowerCase()), eq(freeTrialsTable.platform, platform)),
      eq(freeTrialsTable.ipAddress, ipAddress),
      eq(freeTrialsTable.sessionHash, sessionHash),
    )
  );

  if (existing.length > 0) {
    res.status(409).json({ error: "Trial already claimed for this account or device" });
    return;
  }

  await db.insert(freeTrialsTable).values({
    username: username.toLowerCase(),
    platform,
    email: email ?? null,
    ipAddress,
    sessionHash,
  });

  req.log.info({ username, platform }, "Free trial claimed");

  res.json({
    success: true,
    message: `Your 10 followers are being delivered to @${username}. This usually takes a few minutes.`,
    followersDelivered: 10,
  });
});

export default router;
