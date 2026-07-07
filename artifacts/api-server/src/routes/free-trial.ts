import { Router, type IRouter } from "express";
import { eq, or, and, asc } from "drizzle-orm";
import { db, freeTrialsTable, offersTable, categoriesTable, platformsTable, ordersTable, providersTable } from "@workspace/db";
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

  // Abuse check: same username+platform, same IP, or same session fingerprint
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

  // ── Find cheapest linked offer for this platform ──
  // Look for any offer under a category whose platform slug matches
  let providerOrderId: string | null = null;
  let deliveredQty = 10;
  let autoFulfilled = false;

  try {
    const cheapOffers = await db
      .select({
        offerId: offersTable.id,
        providerServiceId: offersTable.providerServiceId,
        minQuantity: offersTable.minQuantity,
        providerId: offersTable.providerId,
        providerApiUrl: providersTable.apiUrl,
        providerApiKey: providersTable.apiKey,
      })
      .from(offersTable)
      .innerJoin(categoriesTable, eq(offersTable.categoryId, categoriesTable.id))
      .innerJoin(platformsTable, eq(categoriesTable.platformId, platformsTable.id))
      .innerJoin(providersTable, eq(offersTable.providerId, providersTable.id))
      .where(
        and(
          eq(platformsTable.slug, platform),
          eq(providersTable.isActive, true),
        )
      )
      .orderBy(asc(offersTable.retailPricePerK))
      .limit(5);

    const candidate = cheapOffers.find(o =>
      o.providerServiceId && o.providerApiKey && o.providerApiUrl && o.minQuantity <= 50
    );

    if (candidate && candidate.providerApiKey && candidate.providerApiUrl && candidate.providerServiceId) {
      deliveredQty = candidate.minQuantity;

      // Submit order to SMM provider API
      const body = new URLSearchParams({
        key: candidate.providerApiKey,
        action: "add",
        service: candidate.providerServiceId,
        link: `https://${platform}.com/${username}`,
        quantity: String(deliveredQty),
      });

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const resp = await fetch(candidate.providerApiUrl, {
          method: "POST", signal: controller.signal,
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
        });
        clearTimeout(timeout);
        if (resp.ok) {
          const data = await resp.json() as any;
          providerOrderId = String(data?.order ?? data?.id ?? "");
          autoFulfilled = !!providerOrderId;
        }
      } catch {
        clearTimeout(timeout);
        // Provider call failed — still record claim, manual delivery
      }

      // Record as an order in the orders table
      if (autoFulfilled && providerOrderId && candidate.offerId) {
        await db.insert(ordersTable).values({
          offerId: candidate.offerId,
          buyerEmail: email ?? "free-trial@growthpulse.io",
          targetUsername: username.toLowerCase(),
          quantity: deliveredQty,
          amountPaid: "0.00",
          gatewayUsed: "free-trial",
          gatewayReference: `free-trial-${sessionHash.slice(0, 12)}`,
          status: "processing",
          providerOrderId,
        });
      }
    }
  } catch (lookupErr) {
    // If lookup fails, still continue — record claim and return success
    req.log.warn({ err: lookupErr }, "Free trial provider lookup failed");
  }

  // Record the claim
  await db.insert(freeTrialsTable).values({
    username: username.toLowerCase(),
    platform,
    email: email ?? null,
    ipAddress,
    sessionHash,
  });

  req.log.info({ username, platform, autoFulfilled, providerOrderId }, "Free trial claimed");

  res.json({
    success: true,
    message: autoFulfilled
      ? `Your ${deliveredQty} followers are being delivered to @${username}. Usually takes 1–5 minutes.`
      : `Your trial has been queued! Followers will be delivered to @${username} within 60 minutes.`,
    followersDelivered: deliveredQty,
    autoFulfilled,
  });
});

export default router;
