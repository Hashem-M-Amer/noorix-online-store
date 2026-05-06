import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import productsRouter from "./products.js";
import authRouter from "./auth.js";
import settingsRouter from "./settings.js";
import ratingsRouter from "./ratings.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/products", productsRouter);
router.use("/auth", authRouter);
router.use("/settings", settingsRouter);
router.use("/ratings", ratingsRouter);

export default router;
