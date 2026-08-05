import { pgTable, text, serial, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const catalogueTable = pgTable("catalogue", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull(), // 'anime' | 'series' | 'film'
  year: integer("year").notNull(),
  rating: real("rating").notNull(),
  posterUrl: text("poster_url").notNull(),
  description: text("description"),
  genres: text("genres").array(),
});

export const insertCatalogueSchema = createInsertSchema(catalogueTable).omit({ id: true });
export type InsertCatalogue = z.infer<typeof insertCatalogueSchema>;
export type CatalogueItem = typeof catalogueTable.$inferSelect;
