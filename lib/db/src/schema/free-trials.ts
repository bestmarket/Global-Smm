import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const freeTrialsTable = pgTable("free_trials", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  platform: text("platform").notNull(),
  email: text("email"),
  ipAddress: text("ip_address"),
  sessionHash: text("session_hash"),
  claimedAt: timestamp("claimed_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFreeTrialSchema = createInsertSchema(freeTrialsTable).omit({ id: true, claimedAt: true });
export type InsertFreeTrial = z.infer<typeof insertFreeTrialSchema>;
export type FreeTrial = typeof freeTrialsTable.$inferSelect;
