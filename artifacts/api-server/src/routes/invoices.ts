import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, invoicesTable, eq } from "@workspace/db";
import { GetInvoiceParams, ListInvoicesQueryParams } from "@workspace/api-zod";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

router.get("/", requireAuth, async (req, res) => {
  const query = ListInvoicesQueryParams.parse(req.query);
  let invoices = await db.select().from(invoicesTable).orderBy(invoicesTable.createdAt);

  if (query.userId) invoices = invoices.filter((i) => i.userId === query.userId);

  res.json(invoices.reverse());
});

router.get("/my", requireAuth, async (req: any, res) => {
  const invoices = await db
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.userId, req.userId))
    .orderBy(invoicesTable.createdAt);
  res.json(invoices.reverse());
});

router.get("/:id", requireAuth, async (req, res) => {
  const { id } = GetInvoiceParams.parse({ id: Number(req.params.id) });
  const [invoice] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id));
  if (!invoice) return res.status(404).json({ error: "Invoice not found" });
  res.json(invoice);
});

export default router;
