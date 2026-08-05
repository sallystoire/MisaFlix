import { pgTable, text, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const roomsTable = pgTable("rooms", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  hostName: text("host_name").notNull(),
  viewerCount: integer("viewer_count").notNull().default(0),
  isPublic: boolean("is_public").notNull().default(true),
  currentMedia: text("current_media"),
  currentMediaTitle: text("current_media_title"),
  currentMediaPoster: text("current_media_poster"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRoomSchema = createInsertSchema(roomsTable).omit({ id: true, createdAt: true });
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof roomsTable.$inferSelect;
