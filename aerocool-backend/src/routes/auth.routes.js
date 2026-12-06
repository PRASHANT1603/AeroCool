import { Router } from "express";
import { login, logout, me, changePassword } from "../controllers/auth.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { loginLimiter } from "../middleware/rateLimit.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.post("/login", loginLimiter, asyncHandler(login));
router.post("/logout", requireAdmin, logout);
router.get("/me", requireAdmin, me);
router.patch("/change-password", requireAdmin, asyncHandler(changePassword));
export default router;
