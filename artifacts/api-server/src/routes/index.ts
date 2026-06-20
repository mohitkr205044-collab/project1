import { Router, type IRouter } from "express";
import healthRouter from "./health";
import plansRouter from "./plans";
import subscriptionsRouter from "./subscriptions";
import paymentsRouter from "./payments";
import invoicesRouter from "./invoices";
import usersRouter from "./users";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/plans", plansRouter);
router.use("/subscriptions", subscriptionsRouter);
router.use("/payments", paymentsRouter);
router.use("/invoices", invoicesRouter);
router.use("/users", usersRouter);
router.use("/dashboard", dashboardRouter);

export default router;
