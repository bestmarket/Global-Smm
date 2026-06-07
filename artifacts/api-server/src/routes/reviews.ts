import { Router, type IRouter } from "express";
import { eq, desc, and, sql } from "drizzle-orm";
import { db, reviewsTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

function fmt(r: typeof reviewsTable.$inferSelect) {
  return { ...r, createdAt: r.createdAt.toISOString() };
}

router.get("/reviews", async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt((req.query.page as string) ?? "1", 10));
  const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) ?? "12", 10)));
  const platform = req.query.platform as string | undefined;
  const offset = (page - 1) * limit;

  let where = eq(reviewsTable.approved, true);
  if (platform && platform !== "all") {
    where = and(eq(reviewsTable.approved, true), eq(reviewsTable.platform, platform))!;
  }

  const [rows, [{ total }]] = await Promise.all([
    db.select().from(reviewsTable).where(where).orderBy(desc(reviewsTable.createdAt)).limit(limit).offset(offset),
    db.select({ total: sql<number>`count(*)::int` }).from(reviewsTable).where(where),
  ]);

  res.json({
    reviews: rows.map(fmt),
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
  });
});

router.post("/reviews", async (req, res): Promise<void> => {
  const { name, handle, platform, rating, body } = req.body as {
    name?: string; handle?: string; platform?: string; rating?: number; body?: string;
  };
  if (!name || !handle || !platform || !body) {
    res.status(400).json({ error: "name, handle, platform, and body are required" });
    return;
  }
  const r = Math.min(5, Math.max(1, Number(rating ?? 5)));
  const initials = name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
  const [review] = await db.insert(reviewsTable).values({
    name, handle, platform, rating: r, body, avatarInitials: initials,
    verified: false, approved: false,
  }).returning();
  res.status(201).json(fmt(review));
});

router.get("/reviews/admin", requireAdmin, async (req, res): Promise<void> => {
  const rows = await db.select().from(reviewsTable).orderBy(desc(reviewsTable.createdAt));
  res.json(rows.map(fmt));
});

router.patch("/reviews/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { approved, verified } = req.body as { approved?: boolean; verified?: boolean };
  const patch: Partial<typeof reviewsTable.$inferInsert> = {};
  if (approved !== undefined) patch.approved = approved;
  if (verified !== undefined) patch.verified = verified;
  const [updated] = await db.update(reviewsTable).set(patch).where(eq(reviewsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(fmt(updated));
});

router.delete("/reviews/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(reviewsTable).where(eq(reviewsTable.id, id));
  res.status(204).end();
});

export default router;
