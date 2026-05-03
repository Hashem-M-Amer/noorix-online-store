import { Router } from "express";
import {
  getProducts,
  getProduct,
  createProduct,
  getProductStats,
  getCategoryCounts,
} from "../controllers/productController.js";
import { requireAdmin } from "../middlewares/auth.js";

const router = Router();

router.get("/stats/summary", getProductStats);
router.get("/category/counts", getCategoryCounts);
router.get("/", getProducts);
router.get("/:id", getProduct);
router.post("/", requireAdmin, createProduct);

export default router;
