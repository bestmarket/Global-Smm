import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, categoriesTable, platformsTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

router.get("/categories", async (req, res): Promise<void> => {
  const platformId = req.query.platformId ? parseInt(req.query.platformId as string, 10) : undefined;

  const categories = await db
    .select({
      id: categoriesTable.id,
      platformId: categoriesTable.platformId,
      name: categoriesTable.name,
      slug: categoriesTable.slug,
      platform: {
        id: platformsTable.id,
        slug: platformsTable.slug,
        displayName: platformsTable.displayName,
        iconSvgPath: platformsTable.iconSvgPath,
      },
    })
    .from(categoriesTable)
    .leftJoin(platformsTable, eq(categoriesTable.platformId, platformsTable.id))
    .where(platformId ? eq(categoriesTable.platformId, platformId) : undefined)
    .orderBy(categoriesTable.name);

  res.json(categories);
});

router.post("/categories", requireAdmin, async (req, res): Promise<void> => {
  const { platformId, name, slug } = req.body as { platformId?: number; name?: string; slug?: string };
  if (!platformId || !name || !slug) {
    res.status(400).json({ error: "platformId, name, and slug are required" });
    return;
  }
  const [category] = await db.insert(categoriesTable).values({ platformId, name, slug }).returning();
  res.status(201).json(category);
});

router.put("/categories/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { platformId, name, slug } = req.body as { platformId?: number; name?: string; slug?: string };
  if (!platformId || !name || !slug) {
    res.status(400).json({ error: "platformId, name, and slug are required" });
    return;
  }
  const [updated] = await db.update(categoriesTable).set({ platformId, name, slug }).where(eq(categoriesTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/categories/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.sendStatus(204);
});

export default router;
