import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, seoPagesTable, platformsTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

router.get("/seo/slug/:slug", async (req, res): Promise<void> => {
  const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
  const [page] = await db.select().from(seoPagesTable).where(eq(seoPagesTable.slug, slug));
  if (!page) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...page });
});

router.get("/seo", async (req, res): Promise<void> => {
  const platformId = req.query.platformId ? parseInt(req.query.platformId as string, 10) : undefined;
  const country = req.query.country as string | undefined;

  let query = db.select().from(seoPagesTable).$dynamic();
  if (platformId) query = query.where(eq(seoPagesTable.platformId, platformId));
  else if (country) query = query.where(eq(seoPagesTable.countryTarget, country));

  const pages = await query.orderBy(seoPagesTable.metaTitle);
  res.json(pages);
});

router.get("/seo/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [page] = await db.select().from(seoPagesTable).where(eq(seoPagesTable.id, id));
  if (!page) { res.status(404).json({ error: "Not found" }); return; }
  res.json(page);
});

router.post("/seo", requireAdmin, async (req, res): Promise<void> => {
  const data = req.body;
  if (!data.slug || !data.metaTitle || !data.metaDescription || !data.h1Title) {
    res.status(400).json({ error: "slug, metaTitle, metaDescription, and h1Title are required" });
    return;
  }
  const [page] = await db.insert(seoPagesTable).values({
    slug: data.slug, metaTitle: data.metaTitle, metaDescription: data.metaDescription,
    metaKeywords: data.metaKeywords ?? null, h1Title: data.h1Title,
    contentBody: data.contentBody ?? null, countryTarget: data.countryTarget ?? null,
    platformId: data.platformId ?? null,
  }).returning();
  res.status(201).json(page);
});

router.put("/seo/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const data = req.body;
  const [updated] = await db.update(seoPagesTable).set({
    slug: data.slug, metaTitle: data.metaTitle, metaDescription: data.metaDescription,
    metaKeywords: data.metaKeywords ?? null, h1Title: data.h1Title,
    contentBody: data.contentBody ?? null, countryTarget: data.countryTarget ?? null,
    platformId: data.platformId ?? null,
  }).where(eq(seoPagesTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/seo/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(seoPagesTable).where(eq(seoPagesTable.id, id));
  res.sendStatus(204);
});

export default router;
