import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, cronJobsTable } from "@workspace/db";
import { requireAdmin } from "./auth";
import { runJobByType } from "../lib/cron-runner";

const router: IRouter = Router();

function serializeJob(j: typeof cronJobsTable.$inferSelect) {
  return {
    ...j,
    lastRunAt: j.lastRunAt?.toISOString() ?? null,
    createdAt: j.createdAt.toISOString(),
  };
}

router.get("/cron-jobs", requireAdmin, async (_req, res): Promise<void> => {
  const jobs = await db.select().from(cronJobsTable).orderBy(desc(cronJobsTable.createdAt));
  res.json(jobs.map(serializeJob));
});

router.post("/cron-jobs", requireAdmin, async (req, res): Promise<void> => {
  const { name, jobType, cronExpression, isEnabled } = req.body as Record<string, any>;
  if (!name || !jobType || !cronExpression) {
    res.status(400).json({ error: "name, jobType, cronExpression are required" });
    return;
  }
  const [job] = await db.insert(cronJobsTable).values({
    name,
    jobType,
    cronExpression,
    isEnabled: isEnabled ?? true,
    lastRunStatus: "idle",
  }).returning();
  res.status(201).json(serializeJob(job));
});

router.put("/cron-jobs/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { name, jobType, cronExpression, isEnabled } = req.body as Record<string, any>;
  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = name;
  if (jobType !== undefined) updates.jobType = jobType;
  if (cronExpression !== undefined) updates.cronExpression = cronExpression;
  if (isEnabled !== undefined) updates.isEnabled = isEnabled;

  const [updated] = await db.update(cronJobsTable).set(updates).where(eq(cronJobsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(serializeJob(updated));
});

router.delete("/cron-jobs/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(cronJobsTable).where(eq(cronJobsTable.id, id));
  res.status(204).end();
});

router.post("/cron-jobs/:id/trigger", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const [job] = await db.select().from(cronJobsTable).where(eq(cronJobsTable.id, id));
  if (!job) { res.status(404).json({ error: "Not found" }); return; }

  await db.update(cronJobsTable).set({ lastRunStatus: "running", lastRunAt: new Date() }).where(eq(cronJobsTable.id, id));

  runJobByType(job.jobType).then(async (msg) => {
    await db.update(cronJobsTable).set({ lastRunStatus: "success", lastRunMessage: msg, lastRunAt: new Date() }).where(eq(cronJobsTable.id, id));
  }).catch(async (err: Error) => {
    await db.update(cronJobsTable).set({ lastRunStatus: "failed", lastRunMessage: err.message }).where(eq(cronJobsTable.id, id));
  });

  res.json({ triggered: true, jobId: id });
});

export default router;
