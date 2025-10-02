import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(), // 'groom' or 'bride'
  name: text("name").notNull(),
});

export const invitees = pgTable("invitees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  relationship: text("relationship"),
  invitedBy: text("invited_by").notNull(), // 'groom' or 'bride'
  allowStay: boolean("allow_stay").default(false),
  allowPlusOne: boolean("allow_plus_one").default(false),
  maxGuestCount: integer("max_guest_count").default(2),
  notes: text("notes"),
  encryptedId: text("encrypted_id").notNull().unique(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const rsvps = pgTable("rsvps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  inviteeId: varchar("invitee_id").notNull(),
  attending: boolean("attending").notNull(),
  guestCount: integer("guest_count").default(1),
  phone: text("phone"),
  email: text("email"),
  message: text("message"),
  needsStay: boolean("needs_stay").default(false),
  stayDetails: jsonb("stay_details"), // { checkIn, checkOut, roomType, specialRequirements }
  submittedAt: timestamp("submitted_at").default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertInviteeSchema = createInsertSchema(invitees).omit({
  id: true,
  encryptedId: true,
  createdAt: true,
});

export const insertRsvpSchema = createInsertSchema(rsvps).omit({
  id: true,
  submittedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertInvitee = z.infer<typeof insertInviteeSchema>;
export type Invitee = typeof invitees.$inferSelect;
export type InsertRsvp = z.infer<typeof insertRsvpSchema>;
export type Rsvp = typeof rsvps.$inferSelect;

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginCredentials = z.infer<typeof loginSchema>;
