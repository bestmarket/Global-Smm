import { pgTable, serial, text, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gatewaysTable = pgTable("gateway_settings", {
  id: serial("id").primaryKey(),
  gatewayName: text("gateway_name").notNull().unique(),
  publicKey: text("public_key"),
  secretKey: text("secret_key"),
  webhookSecret: text("webhook_secret"),
  isEnabled: boolean("is_enabled").notNull().default(false),
});

export const insertGatewaySchema = createInsertSchema(gatewaysTable).omit({ id: true });
export type InsertGateway = z.infer<typeof insertGatewaySchema>;
export type Gateway = typeof gatewaysTable.$inferSelect;
