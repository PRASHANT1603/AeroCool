import { Router } from "express";
import { products, projects } from "../controllers/catalog.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const productRoutes = Router();
productRoutes.get("/", asyncHandler(products.publicList));
productRoutes.get("/:slug", asyncHandler(products.publicGet));
productRoutes.get("/admin/all", requireAdmin, asyncHandler(products.adminList));
productRoutes.post("/", requireAdmin, asyncHandler(products.create));
productRoutes.patch("/:id", requireAdmin, asyncHandler(products.update));
productRoutes.delete("/:id", requireAdmin, asyncHandler(products.remove));

export const projectRoutes = Router();
projectRoutes.get("/", asyncHandler(projects.publicList));
projectRoutes.get("/:slug", asyncHandler(projects.publicGet));
projectRoutes.get("/admin/all", requireAdmin, asyncHandler(projects.adminList));
projectRoutes.post("/", requireAdmin, asyncHandler(projects.create));
projectRoutes.patch("/:id", requireAdmin, asyncHandler(projects.update));
projectRoutes.delete("/:id", requireAdmin, asyncHandler(projects.remove));
