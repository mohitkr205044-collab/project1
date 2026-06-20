import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, plansTable, subscriptionsTable, paymentsTable, invoicesTable, eq, and } from "@workspace/db";
import { GetRevenueSeriesQueryParams, GetCustomerGrowthQueryParams, GetRecentActivityQueryParams, GetChurnRateQueryParams } from "@workspace/api-zod";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

router.get("/summary", requireAuth, async (req, res) => {
  const [allPayments, allSubscriptions, allUsers] = await Promise.all([
    db.select().from(paymentsTable),
    db.select().from(subscriptionsTable),
    db.select().from(usersTable),
  ]);

  const succeededPayments = allPayments.filter((p) => p.status === "succeeded");
  const totalRevenue = succeededPayments.reduce((sum, p) => sum + p.amount, 0);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const monthlyRevenue = succeededPayments
    .filter((p) => new Date(p.createdAt) >= monthStart)
    .reduce((sum, p) => sum + p.amount, 0);

  const lastMonthRevenue = succeededPayments
    .filter((p) => new Date(p.createdAt) >= lastMonthStart && new Date(p.createdAt) < monthStart)
    .reduce((sum, p) => sum + p.amount, 0);

  const activeSubscriptions = allSubscriptions.filter((s) => s.status === "active");
  const canceledThisMonth = allSubscriptions.filter(
    (s) => s.status === "canceled" && s.endDate && new Date(s.endDate) >= monthStart,
  );

  const newCustomers = allUsers.filter((u) => new Date(u.createdAt) >= monthStart).length;
  const totalCustomers = allUsers.length;

  const churnRate =
    activeSubscriptions.length > 0
      ? (canceledThisMonth.length / (activeSubscriptions.length + canceledThisMonth.length)) * 100
      : 0;

  const growth =
    lastMonthRevenue > 0 ? ((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0;

  const mrr = activeSubscriptions.length > 0
    ? totalRevenue / Math.max(1, Math.ceil((now.getTime() - new Date(allSubscriptions[0]?.createdAt ?? now).getTime()) / (1000 * 60 * 60 * 24 * 30)))
    : monthlyRevenue;

  res.json({
    totalRevenue,
    monthlyRevenue,
    activeSubscribers: activeSubscriptions.length,
    totalCustomers,
    newCustomersThisMonth: newCustomers,
    churnRate: parseFloat(churnRate.toFixed(2)),
    growth: parseFloat(growth.toFixed(2)),
    mrr: parseFloat(mrr.toFixed(2)),
    arr: parseFloat((mrr * 12).toFixed(2)),
  });
});

router.get("/revenue", requireAuth, async (req, res) => {
  const query = GetRevenueSeriesQueryParams.parse(req.query);
  const months = Number(query.months ?? 12);
  const now = new Date();
  const points = [];

  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const label = start.toLocaleString("default", { month: "short", year: "2-digit" });

    const payments = await db.select().from(paymentsTable);
    const monthPayments = payments.filter(
      (p) => p.status === "succeeded" && new Date(p.createdAt) >= start && new Date(p.createdAt) < end,
    );
    const revenue = monthPayments.reduce((sum, p) => sum + p.amount, 0);

    points.push({ month: label, revenue: parseFloat(revenue.toFixed(2)), mrr: parseFloat((revenue).toFixed(2)) });
  }

  res.json(points);
});

router.get("/subscriptions-by-plan", requireAuth, async (req, res) => {
  const plans = await db.select().from(plansTable);
  const subscriptions = await db.select().from(subscriptionsTable);
  const payments = await db.select().from(paymentsTable);

  const breakdown = plans.map((plan) => {
    const planSubs = subscriptions.filter((s) => s.planId === plan.id && s.status === "active");
    const planPayments = payments.filter((p) => {
      const sub = subscriptions.find((s) => s.id === p.subscriptionId && s.planId === plan.id);
      return sub && p.status === "succeeded";
    });
    const revenue = planPayments.reduce((sum, p) => sum + p.amount, 0);
    return {
      planName: plan.name,
      count: planSubs.length,
      tier: plan.tier,
      revenue: parseFloat(revenue.toFixed(2)),
    };
  });

  res.json(breakdown);
});

router.get("/customer-growth", requireAuth, async (req, res) => {
  const query = GetCustomerGrowthQueryParams.parse(req.query);
  const months = Number(query.months ?? 12);
  const now = new Date();
  const allUsers = await db.select().from(usersTable);
  const points = [];

  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const label = start.toLocaleString("default", { month: "short", year: "2-digit" });

    const newCustomers = allUsers.filter(
      (u) => new Date(u.createdAt) >= start && new Date(u.createdAt) < end,
    ).length;
    const totalCustomers = allUsers.filter((u) => new Date(u.createdAt) < end).length;

    points.push({ month: label, newCustomers, totalCustomers });
  }

  res.json(points);
});

router.get("/recent-activity", requireAuth, async (req, res) => {
  const query = GetRecentActivityQueryParams.parse(req.query);
  const limit = Number(query.limit ?? 10);

  const [subscriptions, payments, users] = await Promise.all([
    db.select().from(subscriptionsTable).orderBy(subscriptionsTable.createdAt),
    db.select().from(paymentsTable).orderBy(paymentsTable.createdAt),
    db.select().from(usersTable).orderBy(usersTable.createdAt),
  ]);

  const activities: any[] = [];

  for (const sub of subscriptions.slice(-5)) {
    const user = users.find((u) => u.clerkId === sub.userId);
    activities.push({
      id: `sub-${sub.id}`,
      type: sub.status === "canceled" ? "subscription_canceled" : "subscription_created",
      description: `${sub.status === "canceled" ? "Canceled" : "New"} subscription`,
      userId: sub.userId,
      userName: user?.name ?? user?.email ?? "Unknown",
      amount: null,
      createdAt: sub.createdAt,
    });
  }

  for (const payment of payments.slice(-5)) {
    const user = users.find((u) => u.clerkId === payment.userId);
    activities.push({
      id: `pay-${payment.id}`,
      type: payment.status === "succeeded" ? "payment_succeeded" : "payment_failed",
      description: `Payment ${payment.status}`,
      userId: payment.userId,
      userName: user?.name ?? user?.email ?? "Unknown",
      amount: payment.amount,
      createdAt: payment.createdAt,
    });
  }

  for (const user of users.slice(-3)) {
    activities.push({
      id: `user-${user.id}`,
      type: "user_registered",
      description: "New customer registered",
      userId: user.clerkId,
      userName: user.name ?? user.email,
      amount: null,
      createdAt: user.createdAt,
    });
  }

  activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(activities.slice(0, limit));
});

router.get("/churn-rate", requireAuth, async (req, res) => {
  const query = GetChurnRateQueryParams.parse(req.query);
  const months = Number(query.months ?? 6);
  const now = new Date();
  const allSubscriptions = await db.select().from(subscriptionsTable);
  const points = [];

  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const label = start.toLocaleString("default", { month: "short", year: "2-digit" });

    const totalAtStart = allSubscriptions.filter((s) => new Date(s.createdAt) < start).length;
    const churned = allSubscriptions.filter(
      (s) => s.status === "canceled" && s.endDate && new Date(s.endDate) >= start && new Date(s.endDate) < end,
    ).length;

    const churnRate = totalAtStart > 0 ? parseFloat(((churned / totalAtStart) * 100).toFixed(2)) : 0;
    points.push({ month: label, churnRate, churned, total: totalAtStart });
  }

  res.json(points);
});

router.get("/my-usage", requireAuth, async (req: any, res) => {
  const clerkId = req.userId;

  const [sub] = await db
    .select({ subscription: subscriptionsTable, plan: plansTable })
    .from(subscriptionsTable)
    .leftJoin(plansTable, eq(subscriptionsTable.planId, plansTable.id))
    .where(and(eq(subscriptionsTable.userId, clerkId), eq(subscriptionsTable.status, "active")))
    .limit(1);

  const myPayments = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.userId, clerkId));

  const totalSpent = myPayments.filter((p) => p.status === "succeeded").reduce((sum, p) => sum + p.amount, 0);

  if (!sub) {
    return res.json({
      planName: "Free",
      tier: "free",
      startDate: new Date().toISOString(),
      endDate: null,
      status: "inactive",
      totalPayments: myPayments.length,
      totalSpent: parseFloat(totalSpent.toFixed(2)),
      nextBillingDate: null,
      daysRemaining: null,
    });
  }

  const now = new Date();
  const endDate = sub.subscription.endDate;
  const daysRemaining = endDate
    ? Math.max(0, Math.ceil((new Date(endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
    : null;

  const nextBillingDate = sub.plan?.billingCycle === "yearly"
    ? new Date(new Date(sub.subscription.startDate).setFullYear(new Date(sub.subscription.startDate).getFullYear() + 1)).toISOString()
    : new Date(new Date(sub.subscription.startDate).setMonth(new Date(sub.subscription.startDate).getMonth() + 1)).toISOString();

  res.json({
    planName: sub.plan?.name ?? "Unknown",
    tier: sub.plan?.tier ?? "free",
    startDate: sub.subscription.startDate.toISOString(),
    endDate: endDate?.toISOString() ?? null,
    status: sub.subscription.status,
    totalPayments: myPayments.length,
    totalSpent: parseFloat(totalSpent.toFixed(2)),
    nextBillingDate,
    daysRemaining,
  });
});

export default router;
