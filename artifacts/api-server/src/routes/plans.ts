import { Router } from "express";
import { db, plansTable, eq } from "@workspace/db";
import {
  CreatePlanBody,
  UpdatePlanBody,
  UpdatePlanParams,
  DeletePlanParams,
  GetPlanParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const plans = await db.select().from(plansTable).orderBy(plansTable.price);
  res.json(plans);
});

router.post("/", async (req, res) => {
  const body = CreatePlanBody.parse(req.body);
  const [plan] = await db.insert(plansTable).values(body).returning();
  res.status(201).json(plan);
});

router.get("/:id", async (req, res) => {
  const { id } = GetPlanParams.parse({ id: Number(req.params.id) });
  const [plan] = await db.select().from(plansTable).where(eq(plansTable.id, id));
  if (!plan) return res.status(404).json({ error: "Plan not found" });
  res.json(plan);
});

router.patch("/:id", async (req, res) => {
  const { id } = UpdatePlanParams.parse({ id: Number(req.params.id) });
  const body = UpdatePlanBody.parse(req.body);
  const [plan] = await db.update(plansTable).set(body).where(eq(plansTable.id, id)).returning();
  if (!plan) return res.status(404).json({ error: "Plan not found" });
  res.json(plan);
});

router.delete("/:id", async (req, res) => {
  const { id } = DeletePlanParams.parse({ id: Number(req.params.id) });
  await db.delete(plansTable).where(eq(plansTable.id, id));
  res.status(204).send();
});

export default router;
