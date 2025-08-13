import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  organization: text("organization").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("user"),
});

export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  platforms: json("platforms").$type<string[]>().notNull().default([]),
  category: text("category").notNull(),
  mediaUrl: text("media_url"),
  mediaType: text("media_type"),
  scheduledAt: timestamp("scheduled_at"),
  publishedAt: timestamp("published_at"),
  status: text("status").notNull().default("draft"), // draft, pending_approval, approved, published, rejected, failed
  approvalStatus: text("approval_status").notNull().default("none"), // none, pending, approved, rejected
  approvalChannel: text("approval_channel"), // line, phone, meeting, email
  approverUserId: varchar("approver_user_id").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  approvalNotes: text("approval_notes"),
  ayrshareResponse: json("ayrshare_response"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  icon: text("icon").notNull(),
  description: text("description").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  usageCount: integer("usage_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const aiSuggestions = pgTable("ai_suggestions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").references(() => posts.id),
  suggestion: text("suggestion").notNull(),
  type: text("type").notNull(), // content, hashtag, improvement
  applied: boolean("applied").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const socialAccounts = pgTable("social_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(), // facebook, line
  accountId: text("account_id").notNull(),
  accountName: text("account_name").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  accessToken: text("access_token"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  organization: true,
  name: true,
  role: true,
});

export const insertPostSchema = createInsertSchema(posts).pick({
  content: true,
  platforms: true,
  category: true,
  mediaUrl: true,
  mediaType: true,
  scheduledAt: true,
  approvalChannel: true,
});

export const approvalRequestSchema = createInsertSchema(posts).pick({
  approvalChannel: true,
  approvalNotes: true,
}).extend({
  postId: z.string(),
  approverId: z.string().optional(),
});

export const approvalResponseSchema = z.object({
  postId: z.string(),
  approved: z.boolean(),
  notes: z.string().optional(),
});

export const insertTemplateSchema = createInsertSchema(templates).pick({
  title: true,
  content: true,
  category: true,
  icon: true,
  description: true,
});

export const insertSocialAccountSchema = createInsertSchema(socialAccounts).pick({
  platform: true,
  accountId: true,
  accountName: true,
  accessToken: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Template = typeof templates.$inferSelect;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type AiSuggestion = typeof aiSuggestions.$inferSelect;
export type SocialAccount = typeof socialAccounts.$inferSelect;
export type InsertSocialAccount = z.infer<typeof insertSocialAccountSchema>;
export type ApprovalRequest = z.infer<typeof approvalRequestSchema>;
export type ApprovalResponse = z.infer<typeof approvalResponseSchema>;

// Categories enum
export const SERVICE_CATEGORIES = {
  water: "บริการน้ำประปา",
  tax: "ภาษีป้าย", 
  announcement: "ประกาศทั่วไป",
  emergency: "แจ้งเหตุฉุกเฉิน",
  event: "กิจกรรมชุมชน",
  health: "สาธารณสุข",
} as const;

export const APPROVAL_CHANNELS = {
  line: "LINE",
  phone: "โทรศัพท์",
  meeting: "ประชุม",
  email: "อีเมล",
} as const;

export const APPROVAL_STATUS = {
  none: "ไม่ต้องอนุมัติ",
  pending: "รออนุมัติ",
  approved: "อนุมัติแล้ว",
  rejected: "ไม่อนุมัติ",
} as const;

export type ServiceCategory = keyof typeof SERVICE_CATEGORIES;
export type ApprovalChannel = keyof typeof APPROVAL_CHANNELS;
export type ApprovalStatus = keyof typeof APPROVAL_STATUS;
