import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const reviewsTable = pgTable("reviews", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  handle: text("handle").notNull(),
  platform: text("platform").notNull(),
  rating: integer("rating").notNull().default(5),
  body: text("body").notNull(),
  avatarInitials: text("avatar_initials"),
  verified: boolean("verified").notNull().default(false),
  approved: boolean("approved").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
