import { Router, type IRouter } from "express";
import { eq, count, sum, desc } from "drizzle-orm";
import { db, ordersTable, offersTable, providersTable, ticketsTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

router.get("/dashboard/metrics", requireAdmin, async (_req, res): Promise<void> => {
  const [
    [{ totalOrders }],
    [{ totalRevenue }],
    [{ pendingOrders }],
    [{ completedOrders }],
    [{ failedOrders }],
    [{ totalProviders }],
    [{ openTickets }],
    [{ activeOffers }],
  ] = await Promise.all([
    db.select({ totalOrders: count() }).from(ordersTable),
    db.select({ totalRevenue: sum(ordersTable.amountPaid) }).from(ordersTable),
    db.select({ pendingOrders: count() }).from(ordersTable).where(eq(ordersTable.status, "pending")),
    db.select({ completedOrders: count() }).from(ordersTable).where(eq(ordersTable.status, "completed")),
    db.select({ failedOrders: count() }).from(ordersTable).where(eq(ordersTable.status, "failed")),
    db.select({ totalProviders: count() }).from(providersTable).where(eq(providersTable.isActive, true)),
    db.select({ openTickets: count() }).from(ticketsTable).where(eq(ticketsTable.status, "open")),
    db.select({ activeOffers: count() }).from(offersTable),
  ]);

  res.json({
    totalOrders: Number(totalOrders),
    totalRevenue: Number(totalRevenue ?? 0),
    pendingOrders: Number(pendingOrders),
    completedOrders: Number(completedOrders),
    failedOrders: Number(failedOrders),
    totalProviders: Number(totalProviders),
    openTickets: Number(openTickets),
    activeOffers: Number(activeOffers),
  });
});

router.get("/dashboard/recent-orders", requireAdmin, async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(10);
  res.json(orders.map(o => ({ ...o, amountPaid: Number(o.amountPaid), createdAt: o.createdAt.toISOString() })));
});

router.get("/dashboard/order-stats", requireAdmin, async (_req, res): Promise<void> => {
  const allOrders = await db.select({ status: ordersTable.status }).from(ordersTable);
  const stats = allOrders.reduce((acc: Record<string, number>, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});
  res.json(Object.entries(stats).map(([status, ct]) => ({ status, count: ct })));
});

router.get("/dashboard/revenue-by-gateway", requireAdmin, async (_req, res): Promise<void> => {
  const orders = await db.select({
    gatewayUsed: ordersTable.gatewayUsed,
    amountPaid: ordersTable.amountPaid,
  }).from(ordersTable).where(eq(ordersTable.status, "completed"));

  const byGateway = orders.reduce((acc: Record<string, { revenue: number; orderCount: number }>, o) => {
    if (!acc[o.gatewayUsed]) acc[o.gatewayUsed] = { revenue: 0, orderCount: 0 };
    acc[o.gatewayUsed].revenue += Number(o.amountPaid);
    acc[o.gatewayUsed].orderCount += 1;
    return acc;
  }, {});

  res.json(Object.entries(byGateway).map(([gateway, data]) => ({ gateway, revenue: data.revenue, orderCount: data.orderCount })));
});

export default router;
