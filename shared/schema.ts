import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user_general"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const properties = pgTable("properties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  bedrooms: text("bedrooms"),
  city: text("city").notNull(),
  price: integer("price").notNull(),
  availableFrom: text("available_from").notNull(),
  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone").notNull(),
  image: text("image"),
  imageUrl: text("image_url"),
  furnishing: text("furnishing"),
  bathrooms: integer("bathrooms"),
  airConditioning: boolean("air_conditioning"),
  parking: boolean("parking"),
  balcony: boolean("balcony"),
  roof: boolean("roof"),
  yard: boolean("yard"),
  seafront: boolean("seafront"),
  seaView: boolean("sea_view"),
  pool: boolean("pool"),
  jacuzzi: boolean("jacuzzi"),
  unfurnished: boolean("unfurnished"),
  lift: boolean("lift"),
  petFriendly: boolean("pet_friendly"),
  garage: boolean("garage"),
  shortLets: boolean("short_lets"),
  subletting: boolean("subletting"),
  sharing: boolean("sharing"),
  description: text("description"),
  hide: text("hide").notNull().default("show"),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
  ownerRevealed: integer("owner_revealed").notNull().default(0),
  whatsappClicks: integer("whatsapp_clicks").notNull().default(0),
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  hide: true,
  uploadedAt: true,
  ownerRevealed: true,
  whatsappClicks: true,
});

export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof properties.$inferSelect;

export const accessLogs = pgTable("access_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull(),
  action: text("action").notNull(),
  propertyId: varchar("property_id"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertAccessLogSchema = createInsertSchema(accessLogs).omit({
  id: true,
  timestamp: true,
});

export type InsertAccessLog = z.infer<typeof insertAccessLogSchema>;
export type AccessLog = typeof accessLogs.$inferSelect;

export const userPropertyStatus = pgTable("user_property_status", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  propertyId: varchar("property_id").notNull(),
  markedAsRented: boolean("marked_as_rented").notNull().default(false),
  markedAt: timestamp("marked_at").notNull().defaultNow(),
});

export const insertUserPropertyStatusSchema = createInsertSchema(userPropertyStatus).omit({
  id: true,
  markedAt: true,
});

export type InsertUserPropertyStatus = z.infer<typeof insertUserPropertyStatusSchema>;
export type UserPropertyStatus = typeof userPropertyStatus.$inferSelect;

export const adminSettings = pgTable("admin_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  watermarkUrl: text("watermark_url"),
  brightness: integer("brightness").notNull().default(0),
  contrast: integer("contrast").notNull().default(0),
  saturation: integer("saturation").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertAdminSettingsSchema = createInsertSchema(adminSettings).omit({
  id: true,
  updatedAt: true,
});

export type InsertAdminSettings = z.infer<typeof insertAdminSettingsSchema>;
export type AdminSettings = typeof adminSettings.$inferSelect;

export const propertyImages = pgTable("property_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  propertyId: varchar("property_id").notNull(),
  imageUrl: text("image_url").notNull(),
  originalUrl: text("original_url"),
  googleDriveId: text("google_drive_id"),
  isPrimary: boolean("is_primary").notNull().default(false),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
});

export const insertPropertyImageSchema = createInsertSchema(propertyImages).omit({
  id: true,
  uploadedAt: true,
});

export type InsertPropertyImage = z.infer<typeof insertPropertyImageSchema>;
export type PropertyImage = typeof propertyImages.$inferSelect;
