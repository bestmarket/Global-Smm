import { pgTable, serial, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const cronJobsTable = pgTable("cron_jobs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  jobType: text("job_type").notNull(),
  cronExpression: text("cron_expression").notNull(),
  isEnabled: boolean("is_enabled").notNull().default(true),
  lastRunAt: timestamp("last_run_at", { withTimezone: true }),
  lastRunStatus: text("last_run_status").default("idle"),
  lastRunMessage: text("last_run_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCronJobSchema = createInsertSchema(cronJobsTable).omit({ id: true, createdAt: true, lastRunAt: true });
export type InsertCronJob = z.infer<typeof insertCronJobSchema>;
export type CronJob = typeof cronJobsTable.$inferSelect;
