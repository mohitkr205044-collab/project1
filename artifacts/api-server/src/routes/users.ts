import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, eq } from "@workspace/db";
import {
  GetUserParams,
  UpdateUserBody,
  UpdateUserParams,
  DeleteUserParams,
  ListUsersQueryParams,
  UpdateMeBody,
} from "@workspace/api-zod";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

// JIT provision / get current user
router.get("/me", requireAuth, async (req: any, res) => {
  const auth = getAuth(req);
  const clerkId = auth?.userId!;

  let [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));

  if (!user) {
    // JIT provision user row from Clerk session claims
    const claims = auth?.sessionClaims as any;
    const email = claims?.email ?? `${clerkId}@subflow.app`;
    const name = claims?.name ?? claims?.full_name ?? null;
    const avatarUrl = claims?.image_url ?? claims?.picture ?? null;

    [user] = await db
      .insert(usersTable)
      .values({ clerkId, email, name, avatarUrl, role: "customer" })
      .onConflictDoUpdate({
        target: usersTable.clerkId,
        set: { email, name, avatarUrl },
      })
      .returning();
  }

  res.json(user);
});

router.patch("/me", requireAuth, async (req: any, res) => {
  const auth = getAuth(req);
  const clerkId = auth?.userId!;
  const body = UpdateMeBody.parse(req.body);

  const [user] = await db
    .update(usersTable)
    .set(body)
    .where(eq(usersTable.clerkId, clerkId))
    .returning();

  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

router.get("/", requireAuth, async (req, res) => {
  const query = ListUsersQueryParams.parse(req.query);
  let users = await db.select().from(usersTable).orderBy(usersTable.createdAt);

  if (query.role) users = users.filter((u) => u.role === query.role);
  if (query.search) {
    const s = query.search.toLowerCase();
    users = users.filter(
      (u) =>
        u.name?.toLowerCase().includes(s) ||
        u.email.toLowerCase().includes(s),
    );
  }

  res.json(users.reverse());
});

router.get("/:id", requireAuth, async (req, res) => {
  const { id } = GetUserParams.parse({ id: req.params.id });
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.clerkId, id));
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

router.patch("/:id", requireAuth, async (req, res) => {
  const { id } = UpdateUserParams.parse({ id: req.params.id });
  const body = UpdateUserBody.parse(req.body);
  const [user] = await db
    .update(usersTable)
    .set(body)
    .where(eq(usersTable.clerkId, id))
    .returning();
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const { id } = DeleteUserParams.parse({ id: req.params.id });
  await db.delete(usersTable).where(eq(usersTable.clerkId, id));
  res.status(204).send();
});

export default router;
