import { eq, and, lte } from "drizzle-orm";
import { db, subscriptionsTable, offersTable, ordersTable, cronJobsTable } from "@workspace/db";
import { logger } from "./logger";

export async function runJobByType(jobType: string): Promise<string> {
  switch (jobType) {
    case "process_subscriptions":
      return processSubscriptions();
    case "sync_provider_orders":
      return syncProviderOrders();
    case "cleanup_old_orders":
      return cleanupOldOrders();
    default:
      return `Unknown job type: ${jobType}`;
  }
}

async function processSubscriptions(): Promise<string> {
  const now = new Date();
  const due = await db.select().from(subscriptionsTable).where(
    and(
      eq(subscriptionsTable.status, "active"),
      eq(subscriptionsTable.triggerMode, "scheduled"),
      lte(subscriptionsTable.nextRunAt, now),
    )
  );

  let dispatched = 0;
  for (const sub of due) {
    try {
      const [offer] = await db.select().from(offersTable).where(eq(offersTable.id, sub.offerId));
      if (!offer) continue;

      const amountPaid = (Number(offer.retailPricePerK) * sub.quantity / 1000).toFixed(2);
      await db.insert(ordersTable).values({
        offerId: sub.offerId,
        buyerEmail: sub.buyerEmail,
        targetUsername: sub.targetUrl,
        quantity: sub.quantity,
        amountPaid,
        gatewayUsed: "subscription",
        status: "pending",
      });

      const nextRun = calcNextRun(sub.frequency);
      await db.update(subscriptionsTable).set({
        lastRunAt: now,
        lastRunStatus: "success",
        totalRuns: (sub.totalRuns ?? 0) + 1,
        nextRunAt: nextRun,
      }).where(eq(subscriptionsTable.id, sub.id));

      dispatched++;
    } catch (err) {
      logger.error({ err, subId: sub.id }, "Failed to process subscription");
      await db.update(subscriptionsTable).set({ lastRunStatus: "failed" }).where(eq(subscriptionsTable.id, sub.id));
    }
  }

  return `Processed ${dispatched} of ${due.length} due subscriptions`;
}

async function syncProviderOrders(): Promise<string> {
  return "Provider order sync: no external provider configured yet";
}

async function cleanupOldOrders(): Promise<string> {
  return "Cleanup: no-op (retention policy not configured)";
}

function calcNextRun(frequency: string): Date {
  const now = new Date();
  if (frequency === "weekly") return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  if (frequency === "monthly") return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return new Date(now.getTime() + 24 * 60 * 60 * 1000);
}

let cronInterval: ReturnType<typeof setInterval> | null = null;

export async function startCronScheduler(): Promise<void> {
  if (cronInterval) return;

  logger.info("Starting cron scheduler (60s polling interval)");

  cronInterval = setInterval(async () => {
    try {
      const jobs = await db.select().from(cronJobsTable).where(eq(cronJobsTable.isEnabled, true));
      const now = new Date();

      for (const job of jobs) {
        if (job.lastRunStatus === "running") continue;
        if (!shouldRun(job.cronExpression, job.lastRunAt, now)) continue;

        logger.info({ jobId: job.id, jobType: job.jobType }, "Running scheduled job");
        await db.update(cronJobsTable).set({ lastRunStatus: "running", lastRunAt: now }).where(eq(cronJobsTable.id, job.id));

        runJobByType(job.jobType).then(async (msg) => {
          await db.update(cronJobsTable).set({ lastRunStatus: "success", lastRunMessage: msg, lastRunAt: new Date() }).where(eq(cronJobsTable.id, job.id));
          logger.info({ jobId: job.id }, msg);
        }).catch(async (err: Error) => {
          await db.update(cronJobsTable).set({ lastRunStatus: "failed", lastRunMessage: err.message }).where(eq(cronJobsTable.id, job.id));
          logger.error({ err, jobId: job.id }, "Cron job failed");
        });
      }
    } catch (err) {
      logger.error({ err }, "Cron scheduler tick error");
    }
  }, 60 * 1000);
}

function shouldRun(cronExpr: string, lastRunAt: Date | null, now: Date): boolean {
  const parts = cronExpr.trim().split(/\s+/);
  if (parts.length !== 5) return false;
  const [minute, hour, dom, month, dow] = parts;

  const m = now.getMinutes();
  const h = now.getHours();
  const d = now.getDate();
  const mo = now.getMonth() + 1;
  const wd = now.getDay();

  if (!matchCronField(minute, m)) return false;
  if (!matchCronField(hour, h)) return false;
  if (!matchCronField(dom, d)) return false;
  if (!matchCronField(month, mo)) return false;
  if (!matchCronField(dow, wd)) return false;

  if (lastRunAt) {
    const diffMs = now.getTime() - lastRunAt.getTime();
    if (diffMs < 50 * 1000) return false;
  }

  return true;
}

function matchCronField(field: string, value: number): boolean {
  if (field === "*") return true;
  if (field.includes("/")) {
    const [, step] = field.split("/");
    return value % parseInt(step, 10) === 0;
  }
  if (field.includes(",")) {
    return field.split(",").map(Number).includes(value);
  }
  if (field.includes("-")) {
    const [start, end] = field.split("-").map(Number);
    return value >= start && value <= end;
  }
  return parseInt(field, 10) === value;
}
