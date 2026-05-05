import { Router } from "express";
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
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
router.put("/:id", requireAdmin, updateProduct);
router.delete("/:id", requireAdmin, deleteProduct);

export default router;
