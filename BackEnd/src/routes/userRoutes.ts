
import { Router } from "express";

import {
  getAllUsers,
  getUserById,
  updateUserById,
  getMyProfile,
  updateMyProfile,
  deleteUserById,
} from "../controllers/userController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = Router();

// Logged-in user's profile
router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateMyProfile);

// Admin: manage all users
router.get("/", protect, adminOnly, getAllUsers);
router.delete("/:id", protect, adminOnly, deleteUserById);

// Get and update individual user
router.get("/:id", protect, getUserById);
router.put("/:id", protect, updateUserById);

export default router;
