import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, platformsTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

router.get("/platforms", async (_req, res): Promise<void> => {
  const platforms = await db.select().from(platformsTable).orderBy(platformsTable.displayName);
  res.json(platforms);
});

router.post("/platforms", requireAdmin, async (req, res): Promise<void> => {
  const { slug, displayName, iconSvgPath } = req.body as { slug?: string; displayName?: string; iconSvgPath?: string };
  if (!slug || !displayName) {
    res.status(400).json({ error: "slug and displayName are required" });
    return;
  }
  const [platform] = await db.insert(platformsTable).values({ slug, displayName, iconSvgPath: iconSvgPath ?? null }).returning();
  res.status(201).json(platform);
});

router.put("/platforms/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { slug, displayName, iconSvgPath } = req.body as { slug?: string; displayName?: string; iconSvgPath?: string };
  if (!slug || !displayName) {
    res.status(400).json({ error: "slug and displayName are required" });
    return;
  }
  const [updated] = await db.update(platformsTable).set({ slug, displayName, iconSvgPath: iconSvgPath ?? null }).where(eq(platformsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/platforms/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(platformsTable).where(eq(platformsTable.id, id));
  res.sendStatus(204);
});

export default router;
