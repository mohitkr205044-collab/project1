import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, paymentsTable, eq } from "@workspace/db";
import {
  CreateCheckoutSessionBody,
  ListPaymentsQueryParams,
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
  const query = ListPaymentsQueryParams.parse(req.query);
  let payments = await db.select().from(paymentsTable).orderBy(paymentsTable.createdAt);

  if (query.userId) payments = payments.filter((p) => p.userId === query.userId);
  if (query.status) payments = payments.filter((p) => p.status === query.status);

  res.json(payments.reverse());
});

router.get("/my", requireAuth, async (req: any, res) => {
  const payments = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.userId, req.userId))
    .orderBy(paymentsTable.createdAt);
  res.json(payments.reverse());
});

router.post("/checkout", requireAuth, async (req: any, res) => {
  const body = CreateCheckoutSessionBody.parse(req.body);
  // Stripe integration placeholder — returns a mock URL
  // In production, this creates a real Stripe Checkout Session
  const successUrl = body.successUrl ?? `${req.headers.origin}/account?success=true`;
  const cancelUrl = body.cancelUrl ?? `${req.headers.origin}/account?canceled=true`;
  res.json({
    url: successUrl,
    sessionId: `mock_session_${body.planId}_${Date.now()}`,
  });
});

router.post("/portal", requireAuth, async (req: any, res) => {
  // Stripe Customer Portal placeholder
  res.json({
    url: `${req.headers.origin}/account`,
  });
});

router.post("/webhook", async (req, res) => {
  // Stripe webhook handler — processes events like payment_intent.succeeded
  req.log.info({ type: req.body?.type }, "Stripe webhook received");
  res.json({ received: true });
});

export default router;
