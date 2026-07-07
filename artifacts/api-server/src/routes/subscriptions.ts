import { Router, type IRouter } from "express";
import { eq, desc, and, lte } from "drizzle-orm";
import { db, subscriptionsTable, offersTable, ordersTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

function calcNextRun(frequency: string): Date {
  const now = new Date();
  if (frequency === "weekly") return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  if (frequency === "monthly") return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return new Date(now.getTime() + 24 * 60 * 60 * 1000);
}

function serializeSub(s: typeof subscriptionsTable.$inferSelect) {
  return {
    ...s,
    nextRunAt: s.nextRunAt?.toISOString() ?? null,
    lastRunAt: s.lastRunAt?.toISOString() ?? null,
    createdAt: s.createdAt.toISOString(),
  };
}

router.get("/subscriptions", requireAdmin, async (req, res): Promise<void> => {
  const status = req.query.status as string | undefined;
  const email = req.query.email as string | undefined;
  const limit = Math.min(parseInt(req.query.limit as string ?? "50", 10), 200);
  const offset = parseInt(req.query.offset as string ?? "0", 10);

  const rows = await db.select().from(subscriptionsTable)
    .where(and(
      status ? eq(subscriptionsTable.status, status) : undefined,
      email ? eq(subscriptionsTable.buyerEmail, email) : undefined,
    ))
    .orderBy(desc(subscriptionsTable.createdAt))
    .limit(limit).offset(offset);

  res.json({ subscriptions: rows.map(serializeSub), total: rows.length });
});

router.post("/subscriptions", async (req, res): Promise<void> => {
  const { buyerEmail, offerId, targetUrl, quantity, frequency, triggerMode } = req.body as Record<string, any>;
  if (!buyerEmail || !offerId || !targetUrl || !quantity) {
    res.status(400).json({ error: "buyerEmail, offerId, targetUrl, quantity are required" });
    return;
  }
  const [offer] = await db.select().from(offersTable).where(eq(offersTable.id, Number(offerId)));
  if (!offer) { res.status(404).json({ error: "Offer not found" }); return; }

  const freq = frequency ?? "daily";
  const mode = triggerMode ?? "scheduled";
  const nextRunAt = mode === "scheduled" ? calcNextRun(freq) : null;

  const [sub] = await db.insert(subscriptionsTable).values({
    buyerEmail,
    offerId: Number(offerId),
    targetUrl,
    quantity: Number(quantity),
    frequency: freq,
    triggerMode: mode,
    status: "active",
    nextRunAt,
  }).returning();

  res.status(201).json(serializeSub(sub));
});

router.get("/subscriptions/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const [sub] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.id, id));
  if (!sub) { res.status(404).json({ error: "Not found" }); return; }
  res.json(serializeSub(sub));
});

router.patch("/subscriptions/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { status, frequency, quantity, targetUrl, notes } = req.body as Record<string, any>;
  const updates: Record<string, unknown> = {};
  if (status !== undefined) updates.status = status;
  if (frequency !== undefined) { updates.frequency = frequency; updates.nextRunAt = calcNextRun(frequency); }
  if (quantity !== undefined) updates.quantity = Number(quantity);
  if (targetUrl !== undefined) updates.targetUrl = targetUrl;
  if (notes !== undefined) updates.notes = notes;

  const [updated] = await db.update(subscriptionsTable).set(updates).where(eq(subscriptionsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(serializeSub(updated));
});

router.delete("/subscriptions/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(subscriptionsTable).where(eq(subscriptionsTable.id, id));
  res.status(204).end();
});

router.post("/subscriptions/:id/trigger", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const [sub] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.id, id));
  if (!sub) { res.status(404).json({ error: "Not found" }); return; }
  if (sub.status !== "active") { res.status(400).json({ error: "Subscription is not active" }); return; }

  const [offer] = await db.select().from(offersTable).where(eq(offersTable.id, sub.offerId));
  if (!offer) { res.status(404).json({ error: "Offer not found" }); return; }

  const amountPaid = (Number(offer.retailPricePerK) * sub.quantity / 1000).toFixed(2);
  await db.insert(ordersTable).values({
    offerId: sub.offerId,
    buyerEmail: sub.buyerEmail,
    targetUsername: sub.targetUrl,
    quantity: sub.quantity,
    amountPaid,
    gatewayUsed: "subscription",
    status: "pending",
  });

  await db.update(subscriptionsTable).set({
    lastRunAt: new Date(),
    lastRunStatus: "success",
    totalRuns: (sub.totalRuns ?? 0) + 1,
    nextRunAt: sub.triggerMode === "scheduled" ? calcNextRun(sub.frequency) : null,
  }).where(eq(subscriptionsTable.id, id));

  res.json({ triggered: true });
});

export default router;
