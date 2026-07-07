import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import platformsRouter from "./platforms";
import categoriesRouter from "./categories";
import offersRouter from "./offers";
import ordersRouter from "./orders";
import providersRouter from "./providers";
import gatewaysRouter from "./gateways";
import seoRouter from "./seo";
import ticketsRouter from "./tickets";
import dashboardRouter from "./dashboard";
import freeTrialRouter from "./free-trial";
import socialRouter from "./social";
import reviewsRouter from "./reviews";
import subscriptionsRouter from "./subscriptions";
import cronJobsRouter from "./cron-jobs";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(platformsRouter);
router.use(categoriesRouter);
router.use(offersRouter);
router.use(ordersRouter);
router.use(providersRouter);
router.use(gatewaysRouter);
router.use(seoRouter);
router.use(ticketsRouter);
router.use(dashboardRouter);
router.use(freeTrialRouter);
router.use(socialRouter);
router.use(reviewsRouter);
router.use(subscriptionsRouter);
router.use(cronJobsRouter);

export default router;
