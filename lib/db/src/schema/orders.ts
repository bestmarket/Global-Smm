import { pgTable, serial, text, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { offersTable } from "./offers";

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  offerId: integer("offer_id").notNull().references(() => offersTable.id),
  buyerEmail: text("buyer_email").notNull(),
  targetUsername: text("target_username").notNull(),
  quantity: integer("quantity").notNull(),
  amountPaid: numeric("amount_paid", { precision: 10, scale: 2 }).notNull(),
  gatewayUsed: text("gateway_used").notNull(),
  gatewayReference: text("gateway_reference").unique(),
  status: text("status").notNull().default("pending"),
  providerOrderId: text("provider_order_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
