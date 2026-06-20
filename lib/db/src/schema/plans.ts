import { pgTable, text, serial, boolean, pgEnum, timestamp, real, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const billingCycleEnum = pgEnum("billing_cycle", ["monthly", "yearly"]);
export const tierEnum = pgEnum("tier", ["free", "basic", "premium", "enterprise"]);

export const plansTable = pgTable("plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: real("price").notNull().default(0),
  billingCycle: billingCycleEnum("billing_cycle").notNull().default("monthly"),
  tier: tierEnum("tier").notNull().default("free"),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  trialDays: integer("trial_days"),
  stripePriceId: text("stripe_price_id"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPlanSchema = createInsertSchema(plansTable).omit({ id: true, createdAt: true });
export const updatePlanSchema = insertPlanSchema.partial();

export type InsertPlan = z.infer<typeof insertPlanSchema>;
export type UpdatePlan = z.infer<typeof updatePlanSchema>;
export type Plan = typeof plansTable.$inferSelect;
