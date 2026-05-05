import { Router } from "express";
import { getSiteSettings, updateSiteSettings } from "../controllers/settingsController.js";
import { requireAdmin } from "../middlewares/auth.js";

const router = Router();

router.get("/", getSiteSettings);
router.put("/", requireAdmin, updateSiteSettings);

export default router;
