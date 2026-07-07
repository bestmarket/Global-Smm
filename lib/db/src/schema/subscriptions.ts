import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { offersTable } from "./offers";

export const subscriptionsTable = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  buyerEmail: text("buyer_email").notNull(),
  offerId: integer("offer_id").notNull().references(() => offersTable.id),
  targetUrl: text("target_url").notNull(),
  quantity: integer("quantity").notNull(),
  frequency: text("frequency").notNull().default("daily"),
  triggerMode: text("trigger_mode").notNull().default("scheduled"),
  status: text("status").notNull().default("active"),
  nextRunAt: timestamp("next_run_at", { withTimezone: true }),
  lastRunAt: timestamp("last_run_at", { withTimezone: true }),
  lastRunStatus: text("last_run_status"),
  totalRuns: integer("total_runs").notNull().default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSubscriptionSchema = createInsertSchema(subscriptionsTable).omit({ id: true, createdAt: true, totalRuns: true });
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptionsTable.$inferSelect;
