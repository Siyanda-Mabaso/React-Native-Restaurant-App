
import { Router } from "express";

import {
  addMenuItem,
  getAllMenuItems,
  getAvailableMenuItems,
  getMenuItemById,
  editMenuItem,
  removeMenuItem,
} from "../controllers/menuItemController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = Router();

// Public routes
router.get("/available", getAvailableMenuItems);
router.get("/:id", getMenuItemById);

// Admin routes
router.get("/", protect, adminOnly, getAllMenuItems);
router.post("/", protect, adminOnly, addMenuItem);
router.put("/:id", protect, adminOnly, editMenuItem);
router.delete("/:id", protect, adminOnly, removeMenuItem);

export default router;
