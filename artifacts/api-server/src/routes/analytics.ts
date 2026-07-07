import { Router, type IRouter } from "express";
import { eq, inArray, sum, count, sql } from "drizzle-orm";
import { db, ordersTable, offersTable, categoriesTable, platformsTable, providersTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

/* ─── Margin / profit analytics ─── */
router.get("/analytics/margin", requireAdmin, async (_req, res): Promise<void> => {
  // Per-platform revenue + cost
  const byPlatform = await db
    .select({
      platform: platformsTable.displayName,
      slug: platformsTable.slug,
      totalRevenue: sum(ordersTable.amountPaid).mapWith(Number),
      totalOrders: count(ordersTable.id),
      totalCostRaw: sql<number>`SUM(${ordersTable.quantity}::numeric / 1000.0 * COALESCE(${offersTable.wholesalePricePerK}::numeric, 0))`,
    })
    .from(ordersTable)
    .innerJoin(offersTable, eq(ordersTable.offerId, offersTable.id))
    .innerJoin(categoriesTable, eq(offersTable.categoryId, categoriesTable.id))
    .innerJoin(platformsTable, eq(categoriesTable.platformId, platformsTable.id))
    .where(inArray(ordersTable.status, ["completed", "processing"]))
    .groupBy(platformsTable.displayName, platformsTable.slug);

  // Per-provider revenue + cost
  const byProvider = await db
    .select({
      provider: providersTable.name,
      totalRevenue: sum(ordersTable.amountPaid).mapWith(Number),
      totalOrders: count(ordersTable.id),
      totalCostRaw: sql<number>`SUM(${ordersTable.quantity}::numeric / 1000.0 * COALESCE(${offersTable.wholesalePricePerK}::numeric, 0))`,
    })
    .from(ordersTable)
    .innerJoin(offersTable, eq(ordersTable.offerId, offersTable.id))
    .innerJoin(providersTable, eq(offersTable.providerId, providersTable.id))
    .where(inArray(ordersTable.status, ["completed", "processing"]))
    .groupBy(providersTable.name);

  // Top 10 offers by profit
  const topOffers = await db
    .select({
      offerTitle: offersTable.title,
      platform: platformsTable.displayName,
      totalRevenue: sum(ordersTable.amountPaid).mapWith(Number),
      totalOrders: count(ordersTable.id),
      totalCostRaw: sql<number>`SUM(${ordersTable.quantity}::numeric / 1000.0 * COALESCE(${offersTable.wholesalePricePerK}::numeric, 0))`,
      retailPerK: offersTable.retailPricePerK,
      wholesalePerK: offersTable.wholesalePricePerK,
    })
    .from(ordersTable)
    .innerJoin(offersTable, eq(ordersTable.offerId, offersTable.id))
    .innerJoin(categoriesTable, eq(offersTable.categoryId, categoriesTable.id))
    .innerJoin(platformsTable, eq(categoriesTable.platformId, platformsTable.id))
    .where(inArray(ordersTable.status, ["completed", "processing"]))
    .groupBy(offersTable.title, platformsTable.displayName, offersTable.retailPricePerK, offersTable.wholesalePricePerK)
    .orderBy(sql`SUM(${ordersTable.amountPaid}::numeric) DESC`)
    .limit(10);

  // Overall summary
  const [summary] = await db
    .select({
      totalRevenue: sum(ordersTable.amountPaid).mapWith(Number),
      totalOrders: count(ordersTable.id),
      totalCostRaw: sql<number>`SUM(${ordersTable.quantity}::numeric / 1000.0 * COALESCE(${offersTable.wholesalePricePerK}::numeric, 0))`,
    })
    .from(ordersTable)
    .innerJoin(offersTable, eq(ordersTable.offerId, offersTable.id))
    .where(inArray(ordersTable.status, ["completed", "processing"]));

  const calcMargin = (revenue: number, cost: number) => {
    const profit = revenue - cost;
    const marginPct = revenue > 0 ? ((profit / revenue) * 100) : 0;
    return { revenue: revenue ?? 0, cost: cost ?? 0, profit, marginPct };
  };

  res.json({
    summary: calcMargin(summary?.totalRevenue ?? 0, Number(summary?.totalCostRaw ?? 0)),
    byPlatform: byPlatform.map(r => ({
      platform: r.platform,
      slug: r.slug,
      totalOrders: r.totalOrders,
      ...calcMargin(r.totalRevenue ?? 0, Number(r.totalCostRaw ?? 0)),
    })),
    byProvider: byProvider.map(r => ({
      provider: r.provider,
      totalOrders: r.totalOrders,
      ...calcMargin(r.totalRevenue ?? 0, Number(r.totalCostRaw ?? 0)),
    })),
    topOffers: topOffers.map(r => ({
      offerTitle: r.offerTitle,
      platform: r.platform,
      totalOrders: r.totalOrders,
      retailPerK: Number(r.retailPerK ?? 0),
      wholesalePerK: Number(r.wholesalePerK ?? 0),
      markupPct: r.wholesalePerK && Number(r.wholesalePerK) > 0
        ? (((Number(r.retailPerK ?? 0) - Number(r.wholesalePerK)) / Number(r.wholesalePerK)) * 100)
        : null,
      ...calcMargin(r.totalRevenue ?? 0, Number(r.totalCostRaw ?? 0)),
    })),
  });
});

export default router;
