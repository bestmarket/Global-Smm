import { Router, type IRouter } from "express";
import { eq, desc, count, sum, like, and } from "drizzle-orm";
import { db, ordersTable, offersTable, gatewaysTable, providersTable } from "@workspace/db";
import { requireAdmin } from "./auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/orders", requireAdmin, async (req, res): Promise<void> => {
  const statusFilter = req.query.status as string | undefined;
  const emailFilter = req.query.email as string | undefined;
  const limit = Math.min(parseInt(req.query.limit as string ?? "50", 10), 200);
  const offset = parseInt(req.query.offset as string ?? "0", 10);

  const conditions: any[] = [];
  if (statusFilter) conditions.push(eq(ordersTable.status, statusFilter));
  if (emailFilter) conditions.push(like(ordersTable.buyerEmail, `%${emailFilter}%`));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [orders, [{ total }]] = await Promise.all([
    db.select().from(ordersTable).where(whereClause).orderBy(desc(ordersTable.createdAt)).limit(limit).offset(offset),
    db.select({ total: count() }).from(ordersTable).where(whereClause),
  ]);

  res.json({
    orders: orders.map(o => ({ ...o, amountPaid: Number(o.amountPaid), createdAt: o.createdAt.toISOString() })),
    total: Number(total),
  });
});

router.post("/orders", async (req, res): Promise<void> => {
  const data = req.body;
  if (!data.offerId || !data.buyerEmail || !data.targetUsername || !data.quantity || !data.gatewayUsed) {
    res.status(400).json({ error: "offerId, buyerEmail, targetUsername, quantity, and gatewayUsed are required" });
    return;
  }

  const [offer] = await db.select().from(offersTable).where(eq(offersTable.id, data.offerId));
  if (!offer) { res.status(404).json({ error: "Offer not found" }); return; }

  const amountPaid = (Number(offer.retailPricePerK) * data.quantity / 1000).toFixed(2);

  const [order] = await db.insert(ordersTable).values({
    offerId: data.offerId,
    buyerEmail: data.buyerEmail,
    targetUsername: data.targetUsername,
    quantity: data.quantity,
    amountPaid,
    gatewayUsed: data.gatewayUsed,
    status: "pending",
  }).returning();

  res.status(201).json({ ...order, amountPaid: Number(order.amountPaid), createdAt: order.createdAt.toISOString() });
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...order, amountPaid: Number(order.amountPaid), createdAt: order.createdAt.toISOString() });
});

router.patch("/orders/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { status, providerOrderId } = req.body as { status?: string; providerOrderId?: string };
  if (!status) { res.status(400).json({ error: "status is required" }); return; }
  const [updated] = await db.update(ordersTable)
    .set({ status, ...(providerOrderId !== undefined ? { providerOrderId } : {}) })
    .where(eq(ordersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...updated, amountPaid: Number(updated.amountPaid), createdAt: updated.createdAt.toISOString() });
});

// Payment webhook handler
router.post("/payments/webhook/:gateway", async (req, res): Promise<void> => {
  const gateway = Array.isArray(req.params.gateway) ? req.params.gateway[0] : req.params.gateway;
  req.log.info({ gateway }, "Received payment webhook");

  try {
    const [gatewaySetting] = await db.select().from(gatewaysTable).where(eq(gatewaysTable.gatewayName, gateway));

    if (!gatewaySetting || !gatewaySetting.isEnabled) {
      res.status(400).json({ error: "Gateway not configured or disabled" });
      return;
    }

    const body = req.body as any;
    let reference: string | undefined;
    let isSuccess = false;

    if (gateway === "paystack") {
      isSuccess = body.event === "charge.success";
      reference = body.data?.reference;
    } else if (gateway === "flutterwave") {
      isSuccess = body.event === "charge.completed" && body.data?.status === "successful";
      reference = body.data?.tx_ref;
    } else if (gateway === "paddle") {
      isSuccess = body.event_type === "transaction.completed";
      reference = body.data?.id;
    } else if (gateway === "nowpayments") {
      isSuccess = body.payment_status === "finished" || body.payment_status === "confirmed";
      reference = body.payment_id?.toString();
    }

    if (isSuccess && reference) {
      const [order] = await db.select().from(ordersTable).where(eq(ordersTable.gatewayReference, reference));
      if (order) {
        await db.update(ordersTable).set({ status: "processing" }).where(eq(ordersTable.id, order.id));

        // Background: trigger SMM provider
        const [offer] = await db.select().from(offersTable).where(eq(offersTable.id, order.offerId));
        if (offer?.providerId && offer.providerServiceId) {
          const [provider] = await db.select().from(providersTable).where(eq(providersTable.id, offer.providerId));
          if (provider?.isActive && provider.apiKey) {
            fetch(provider.apiUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                key: provider.apiKey,
                action: "add",
                service: offer.providerServiceId,
                link: `https://instagram.com/${order.targetUsername}`,
                quantity: order.quantity,
              }),
            }).then(async (r) => {
              const data = await r.json() as any;
              if (data.order) {
                await db.update(ordersTable).set({ status: "processing", providerOrderId: data.order.toString() }).where(eq(ordersTable.id, order.id));
              }
            }).catch((err) => logger.error({ err }, "Provider API call failed"));
          }
        }

        req.log.info({ orderId: order.id, gateway }, "Order payment confirmed");
      }
    }

    res.json({ received: true });
  } catch (err) {
    req.log.error({ err }, "Webhook processing error");
    res.json({ received: true });
  }
});

export default router;
