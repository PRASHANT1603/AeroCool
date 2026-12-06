import { Router } from "express";
import { createEnquiry, listEnquiries, getEnquiry, updateEnquiry, archiveEnquiry, createManualEnquiry } from "../controllers/enquiry.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { publicFormLimiter } from "../middleware/rateLimit.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.post("/", publicFormLimiter, asyncHandler(createEnquiry));
router.get("/", requireAdmin, asyncHandler(listEnquiries));
router.post("/manual", requireAdmin, asyncHandler(createManualEnquiry));
router.get("/:id", requireAdmin, asyncHandler(getEnquiry));
router.patch("/:id", requireAdmin, asyncHandler(updateEnquiry));
router.delete("/:id", requireAdmin, asyncHandler(archiveEnquiry));
export default router;
