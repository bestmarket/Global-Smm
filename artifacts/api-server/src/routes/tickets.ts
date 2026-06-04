import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, ticketsTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

router.get("/tickets", requireAdmin, async (req, res): Promise<void> => {
  const statusFilter = req.query.status as string | undefined;
  let query = db.select().from(ticketsTable).$dynamic();
  if (statusFilter) query = query.where(eq(ticketsTable.status, statusFilter));
  const tickets = await query.orderBy(desc(ticketsTable.createdAt));
  res.json(tickets.map(t => ({ ...t, createdAt: t.createdAt.toISOString() })));
});

router.post("/tickets", async (req, res): Promise<void> => {
  const { buyerEmail, subject, message, orderId } = req.body as {
    buyerEmail?: string; subject?: string; message?: string; orderId?: number;
  };
  if (!buyerEmail || !subject || !message) {
    res.status(400).json({ error: "buyerEmail, subject, and message are required" });
    return;
  }
  const [ticket] = await db.insert(ticketsTable).values({
    buyerEmail, subject, message, orderId: orderId ?? null, status: "open",
  }).returning();
  res.status(201).json({ ...ticket, createdAt: ticket.createdAt.toISOString() });
});

router.get("/tickets/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id));
  if (!ticket) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...ticket, createdAt: ticket.createdAt.toISOString() });
});

router.patch("/tickets/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { adminReply, status } = req.body as { adminReply?: string; status?: string };
  const updateData: any = {};
  if (adminReply !== undefined) updateData.adminReply = adminReply;
  if (status !== undefined) updateData.status = status;
  const [updated] = await db.update(ticketsTable).set(updateData).where(eq(ticketsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
});

export default router;
