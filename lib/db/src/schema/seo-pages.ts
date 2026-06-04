import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { platformsTable } from "./platforms";

export const seoPagesTable = pgTable("seo_pages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  metaTitle: text("meta_title").notNull(),
  metaDescription: text("meta_description").notNull(),
  metaKeywords: text("meta_keywords"),
  h1Title: text("h1_title").notNull(),
  contentBody: text("content_body"),
  countryTarget: text("country_target"),
  platformId: integer("platform_id").references(() => platformsTable.id, { onDelete: "set null" }),
});

export const insertSeoPageSchema = createInsertSchema(seoPagesTable).omit({ id: true });
export type InsertSeoPage = z.infer<typeof insertSeoPageSchema>;
export type SeoPage = typeof seoPagesTable.$inferSelect;
