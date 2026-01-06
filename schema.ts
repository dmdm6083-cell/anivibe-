import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Track playback sessions/stats
export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  seed: text("seed").notNull(), // The random seed used for generation
  trackId: text("track_id").notNull(), // The selected audio track
  characterType: text("character_type").notNull(), // male, female, duo
  subtitlesEnabled: text("subtitles_enabled").notNull(), // true, false
  duration: text("duration"),
  createdAt: timestamp("created_at").defaultNow(),
  settings: jsonb("settings"), // Snapshot of randomized parameters
});

export const insertSessionSchema = createInsertSchema(sessions).omit({ 
  id: true, 
  createdAt: true 
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
