import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, subscriptionsTable, plansTable, usersTable, eq, and } from "@workspace/db";
import {
  CreateSubscriptionBody,
  UpdateSubscriptionBody,
  UpdateSubscriptionParams,
  CancelSubscriptionParams,
  GetSubscriptionParams,
  ListSubscriptionsQueryParams,
} from "@workspace/api-zod";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

router.get("/", requireAuth, async (req, res) => {
  const query = ListSubscriptionsQueryParams.parse(req.query);
  const rows = await db
    .select({
      id: subscriptionsTable.id,
      userId: subscriptionsTable.userId,
      planId: subscriptionsTable.planId,
      status: subscriptionsTable.status,
      startDate: subscriptionsTable.startDate,
      endDate: subscriptionsTable.endDate,
      trialEndDate: subscriptionsTable.trialEndDate,
      stripeSubscriptionId: subscriptionsTable.stripeSubscriptionId,
      autoRenew: subscriptionsTable.autoRenew,
      createdAt: subscriptionsTable.createdAt,
      plan: {
        id: plansTable.id,
        name: plansTable.name,
        description: plansTable.description,
        price: plansTable.price,
        billingCycle: plansTable.billingCycle,
        tier: plansTable.tier,
        features: plansTable.features,
        trialDays: plansTable.trialDays,
        stripePriceId: plansTable.stripePriceId,
        isActive: plansTable.isActive,
        createdAt: plansTable.createdAt,
      },
      user: {
        id: usersTable.id,
        clerkId: usersTable.clerkId,
        name: usersTable.name,
        email: usersTable.email,
        role: usersTable.role,
        avatarUrl: usersTable.avatarUrl,
        stripeCustomerId: usersTable.stripeCustomerId,
        isActive: usersTable.isActive,
        createdAt: usersTable.createdAt,
      },
    })
    .from(subscriptionsTable)
    .leftJoin(plansTable, eq(subscriptionsTable.planId, plansTable.id))
    .leftJoin(usersTable, eq(subscriptionsTable.userId, usersTable.clerkId));

  let filtered = rows;
  if (query.status) filtered = filtered.filter((r) => r.status === query.status);
  if (query.userId) filtered = filtered.filter((r) => r.userId === query.userId);
  if (query.planId) filtered = filtered.filter((r) => r.planId === Number(query.planId));

  res.json(filtered);
});

router.post("/", requireAuth, async (req, res) => {
  const body = CreateSubscriptionBody.parse(req.body);
  const [sub] = await db.insert(subscriptionsTable).values({
    userId: body.userId,
    planId: body.planId,
    status: "active",
    startDate: new Date(),
  }).returning();
  res.status(201).json(sub);
});

router.get("/my", requireAuth, async (req: any, res) => {
  const [row] = await db
    .select({
      id: subscriptionsTable.id,
      userId: subscriptionsTable.userId,
      planId: subscriptionsTable.planId,
      status: subscriptionsTable.status,
      startDate: subscriptionsTable.startDate,
      endDate: subscriptionsTable.endDate,
      trialEndDate: subscriptionsTable.trialEndDate,
      stripeSubscriptionId: subscriptionsTable.stripeSubscriptionId,
      autoRenew: subscriptionsTable.autoRenew,
      createdAt: subscriptionsTable.createdAt,
      plan: {
        id: plansTable.id,
        name: plansTable.name,
        description: plansTable.description,
        price: plansTable.price,
        billingCycle: plansTable.billingCycle,
        tier: plansTable.tier,
        features: plansTable.features,
        trialDays: plansTable.trialDays,
        stripePriceId: plansTable.stripePriceId,
        isActive: plansTable.isActive,
        createdAt: plansTable.createdAt,
      },
    })
    .from(subscriptionsTable)
    .leftJoin(plansTable, eq(subscriptionsTable.planId, plansTable.id))
    .where(
      and(
        eq(subscriptionsTable.userId, req.userId),
        eq(subscriptionsTable.status, "active"),
      ),
    )
    .limit(1);

  if (!row) return res.status(404).json({ error: "No active subscription" });
  res.json(row);
});

router.get("/:id", requireAuth, async (req, res) => {
  const { id } = GetSubscriptionParams.parse({ id: Number(req.params.id) });
  const [row] = await db
    .select({
      id: subscriptionsTable.id,
      userId: subscriptionsTable.userId,
      planId: subscriptionsTable.planId,
      status: subscriptionsTable.status,
      startDate: subscriptionsTable.startDate,
      endDate: subscriptionsTable.endDate,
      trialEndDate: subscriptionsTable.trialEndDate,
      stripeSubscriptionId: subscriptionsTable.stripeSubscriptionId,
      autoRenew: subscriptionsTable.autoRenew,
      createdAt: subscriptionsTable.createdAt,
      plan: {
        id: plansTable.id,
        name: plansTable.name,
        description: plansTable.description,
        price: plansTable.price,
        billingCycle: plansTable.billingCycle,
        tier: plansTable.tier,
        features: plansTable.features,
        trialDays: plansTable.trialDays,
        stripePriceId: plansTable.stripePriceId,
        isActive: plansTable.isActive,
        createdAt: plansTable.createdAt,
      },
      user: {
        id: usersTable.id,
        clerkId: usersTable.clerkId,
        name: usersTable.name,
        email: usersTable.email,
        role: usersTable.role,
        avatarUrl: usersTable.avatarUrl,
        stripeCustomerId: usersTable.stripeCustomerId,
        isActive: usersTable.isActive,
        createdAt: usersTable.createdAt,
      },
    })
    .from(subscriptionsTable)
    .leftJoin(plansTable, eq(subscriptionsTable.planId, plansTable.id))
    .leftJoin(usersTable, eq(subscriptionsTable.userId, usersTable.clerkId))
    .where(eq(subscriptionsTable.id, id));

  if (!row) return res.status(404).json({ error: "Subscription not found" });
  res.json(row);
});

router.patch("/:id", requireAuth, async (req, res) => {
  const { id } = UpdateSubscriptionParams.parse({ id: Number(req.params.id) });
  const body = UpdateSubscriptionBody.parse(req.body);
  const updateData: any = { ...body };
  if (body.endDate) updateData.endDate = new Date(body.endDate);
  const [sub] = await db.update(subscriptionsTable).set(updateData).where(eq(subscriptionsTable.id, id)).returning();
  if (!sub) return res.status(404).json({ error: "Subscription not found" });
  res.json(sub);
});

router.post("/:id/cancel", requireAuth, async (req, res) => {
  const { id } = CancelSubscriptionParams.parse({ id: Number(req.params.id) });
  const [sub] = await db
    .update(subscriptionsTable)
    .set({ status: "canceled", endDate: new Date(), autoRenew: false })
    .where(eq(subscriptionsTable.id, id))
    .returning();
  if (!sub) return res.status(404).json({ error: "Subscription not found" });
  res.json(sub);
});

export default router;
