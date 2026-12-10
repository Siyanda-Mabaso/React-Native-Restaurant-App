
import { Router } from "express";

import {
  addCategory,
  getAllCategories,
  getActiveCategories,
  getCategoryById,
  editCategory,
  removeCategory,
} from "../controllers/categoryController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = Router();

// Public routes
router.get("/active", getActiveCategories);
router.get("/:id", getCategoryById);

// Admin routes
router.get("/", protect, adminOnly, getAllCategories);
router.post("/", protect, adminOnly, addCategory);
router.put("/:id", protect, adminOnly, editCategory);
router.delete("/:id", protect, adminOnly, removeCategory);

export default router;
