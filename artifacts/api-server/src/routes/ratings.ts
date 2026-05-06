import { Router } from "express";
import { getProductRatings, createRating } from "../controllers/ratingController.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/:productId", getProductRatings);
router.post("/:productId", requireAuth, createRating);

export default router;
