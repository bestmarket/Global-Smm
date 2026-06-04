import { pgTable, serial, text, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { categoriesTable } from "./categories";
import { providersTable } from "./providers";

export const offersTable = pgTable("offers", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id, { onDelete: "cascade" }),
  providerId: integer("provider_id").references(() => providersTable.id, { onDelete: "set null" }),
  providerServiceId: text("provider_service_id"),
  title: text("title").notNull(),
  description: text("description"),
  minQuantity: integer("min_quantity").notNull().default(100),
  maxQuantity: integer("max_quantity").notNull().default(100000),
  wholesalePricePerK: numeric("wholesale_price_per_k", { precision: 10, scale: 4 }),
  retailPricePerK: numeric("retail_price_per_k", { precision: 10, scale: 4 }).notNull(),
  featuresJson: text("features_json"),
});

export const insertOfferSchema = createInsertSchema(offersTable).omit({ id: true });
export type InsertOffer = z.infer<typeof insertOfferSchema>;
export type Offer = typeof offersTable.$inferSelect;
