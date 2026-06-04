import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, offersTable, categoriesTable, platformsTable, providersTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

const offerSelect = {
  id: offersTable.id,
  categoryId: offersTable.categoryId,
  providerId: offersTable.providerId,
  providerServiceId: offersTable.providerServiceId,
  title: offersTable.title,
  description: offersTable.description,
  minQuantity: offersTable.minQuantity,
  maxQuantity: offersTable.maxQuantity,
  wholesalePricePerK: offersTable.wholesalePricePerK,
  retailPricePerK: offersTable.retailPricePerK,
  featuresJson: offersTable.featuresJson,
};

router.get("/offers", async (req, res): Promise<void> => {
  const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string, 10) : undefined;
  const platformId = req.query.platformId ? parseInt(req.query.platformId as string, 10) : undefined;

  let query = db.select(offerSelect).from(offersTable).$dynamic();

  if (categoryId) {
    query = query.where(eq(offersTable.categoryId, categoryId));
  } else if (platformId) {
    query = query
      .leftJoin(categoriesTable, eq(offersTable.categoryId, categoriesTable.id))
      .where(eq(categoriesTable.platformId, platformId)) as any;
  }

  const offers = await query.orderBy(offersTable.retailPricePerK);
  res.json(offers.map(o => ({ ...o, retailPricePerK: Number(o.retailPricePerK), wholesalePricePerK: o.wholesalePricePerK ? Number(o.wholesalePricePerK) : null })));
});

router.get("/offers/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [offer] = await db.select(offerSelect).from(offersTable).where(eq(offersTable.id, id));
  if (!offer) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...offer, retailPricePerK: Number(offer.retailPricePerK), wholesalePricePerK: offer.wholesalePricePerK ? Number(offer.wholesalePricePerK) : null });
});

router.post("/offers", requireAdmin, async (req, res): Promise<void> => {
  const data = req.body;
  if (!data.categoryId || !data.title || !data.retailPricePerK) {
    res.status(400).json({ error: "categoryId, title, and retailPricePerK are required" });
    return;
  }
  const [offer] = await db.insert(offersTable).values({
    categoryId: data.categoryId,
    providerId: data.providerId ?? null,
    providerServiceId: data.providerServiceId ?? null,
    title: data.title,
    description: data.description ?? null,
    minQuantity: data.minQuantity ?? 100,
    maxQuantity: data.maxQuantity ?? 100000,
    wholesalePricePerK: data.wholesalePricePerK?.toString() ?? null,
    retailPricePerK: data.retailPricePerK.toString(),
    featuresJson: data.featuresJson ?? null,
  }).returning();
  res.status(201).json({ ...offer, retailPricePerK: Number(offer.retailPricePerK), wholesalePricePerK: offer.wholesalePricePerK ? Number(offer.wholesalePricePerK) : null });
});

router.put("/offers/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const data = req.body;
  const [updated] = await db.update(offersTable).set({
    categoryId: data.categoryId,
    providerId: data.providerId ?? null,
    providerServiceId: data.providerServiceId ?? null,
    title: data.title,
    description: data.description ?? null,
    minQuantity: data.minQuantity,
    maxQuantity: data.maxQuantity,
    wholesalePricePerK: data.wholesalePricePerK?.toString() ?? null,
    retailPricePerK: data.retailPricePerK.toString(),
    featuresJson: data.featuresJson ?? null,
  }).where(eq(offersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...updated, retailPricePerK: Number(updated.retailPricePerK), wholesalePricePerK: updated.wholesalePricePerK ? Number(updated.wholesalePricePerK) : null });
});

router.delete("/offers/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(offersTable).where(eq(offersTable.id, id));
  res.sendStatus(204);
});

export default router;
