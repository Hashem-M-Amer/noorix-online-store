import { Router } from "express";
import { register, login, getMe, getAllUsers, updateUserRole, deleteUser, updateProfile } from "../controllers/authController.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, getMe);
router.put("/profile", requireAuth, updateProfile);

// Admin only routes
router.get("/users", requireAdmin, getAllUsers);
router.put("/users/:id/role", requireAdmin, updateUserRole);
router.delete("/users/:id", requireAdmin, deleteUser);

export default router;
