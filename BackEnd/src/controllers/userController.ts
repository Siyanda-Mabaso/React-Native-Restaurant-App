
import type { Response } from "express";
import type { AuthRequest } from "../middleware/authMiddleware.js";

import {
  findAllUsers,
  findUserById,
  updateUser,
  deleteUser,
} from "../services/userService.js";

// Validate numeric user ID
const isValidUserId = (id: string): boolean => {
  return /^\d+$/.test(id) && Number(id) > 0;
};

// Get all users (Admin only)
export const getAllUsers = async (
  _req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const users = await findAllUsers();

    res.status(200).json({
      message: "Users retrieved successfully.",
      users,
    });
  } catch (error) {
    console.error("GET ALL USERS ERROR:", error);

    res.status(500).json({
      message: "Unable to retrieve users.",
    });
  }
};

// Get user by ID
export const getUserById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !isValidUserId(id)) {
      res.status(400).json({
        message: "Please provide a valid user ID.",
      });
      return;
    }

    const userId = Number(id);
    const isAdmin = req.user?.role === "admin";
    const isOwnProfile = req.user?.userId === userId;

    if (!isAdmin && !isOwnProfile) {
      res.status(403).json({
        message: "You are not allowed to view this profile.",
      });
      return;
    }

    const user = await findUserById(userId);

    if (!user) {
      res.status(404).json({
        message: "User not found.",
      });
      return;
    }

    res.status(200).json({
      message: "User retrieved successfully.",
      user,
    });
  } catch (error) {
    console.error("GET USER ERROR:", error);

    res.status(500).json({
      message: "Unable to retrieve user.",
    });
  }
};

// Update user by ID
export const updateUserById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !isValidUserId(id)) {
      res.status(400).json({
        message: "Please provide a valid user ID.",
      });
      return;
    }

    const userId = Number(id);
    const isAdmin = req.user?.role === "admin";
    const isOwnProfile = req.user?.userId === userId;

    if (!isAdmin && !isOwnProfile) {
      res.status(403).json({
        message: "You are not allowed to update this profile.",
      });
      return;
    }

    const {
      name,
      surname,
      email,
      contact_number,
      address,
      role,
    } = req.body;

    if (!isAdmin && role !== undefined) {
      res.status(403).json({
        message: "You are not allowed to change your account role.",
      });
      return;
    }

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      res.status(400).json({
        message: "Name must be a non-empty string.",
      });
      return;
    }

    if (
      surname !== undefined &&
      (typeof surname !== "string" || !surname.trim())
    ) {
      res.status(400).json({
        message: "Surname must be a non-empty string.",
      });
      return;
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        res.status(400).json({
          message: "Please provide a valid email address.",
        });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email.trim())) {
        res.status(400).json({
          message: "Please provide a valid email address.",
        });
        return;
      }
    }

    if (
      contact_number !== undefined &&
      contact_number !== null &&
      typeof contact_number !== "string"
    ) {
      res.status(400).json({
        message: "Contact number must be a string or null.",
      });
      return;
    }

    if (
      address !== undefined &&
      address !== null &&
      typeof address !== "string"
    ) {
      res.status(400).json({
        message: "Address must be a string or null.",
      });
      return;
    }

    if (
      role !== undefined &&
      role !== "customer" &&
      role !== "admin"
    ) {
      res.status(400).json({
        message: "Role must be customer or admin.",
      });
      return;
    }

    if (
      name === undefined &&
      surname === undefined &&
      email === undefined &&
      contact_number === undefined &&
      address === undefined &&
      role === undefined
    ) {
      res.status(400).json({
        message: "Please provide at least one field to update.",
      });
      return;
    }

    const updatedUser = await updateUser(userId, {
      name,
      surname,
      email,
      contact_number,
      address,
      role: isAdmin ? role : undefined,
    });

    if (!updatedUser) {
      res.status(404).json({
        message: "User not found.",
      });
      return;
    }

    res.status(200).json({
      message: "User updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("UPDATE USER ERROR:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        message: "An account with this email already exists.",
      });
      return;
    }

    res.status(500).json({
      message: "Unable to update user.",
    });
  }
};

// Get logged-in user's profile
export const getMyProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        message: "Please log in first.",
      });
      return;
    }

    const user = await findUserById(userId);

    if (!user) {
      res.status(404).json({
        message: "User profile not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Profile retrieved successfully.",
      user,
    });
  } catch (error) {
    console.error("GET MY PROFILE ERROR:", error);

    res.status(500).json({
      message: "Unable to retrieve your profile.",
    });
  }
};

// Update logged-in user's profile
export const updateMyProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        message: "Please log in first.",
      });
      return;
    }

    const {
      name,
      surname,
      email,
      contact_number,
      address,
      role,
    } = req.body;

    if (role !== undefined) {
      res.status(403).json({
        message: "You are not allowed to change your account role.",
      });
      return;
    }

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      res.status(400).json({
        message: "Name must be a non-empty string.",
      });
      return;
    }

    if (
      surname !== undefined &&
      (typeof surname !== "string" || !surname.trim())
    ) {
      res.status(400).json({
        message: "Surname must be a non-empty string.",
      });
      return;
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        res.status(400).json({
          message: "Please provide a valid email address.",
        });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email.trim())) {
        res.status(400).json({
          message: "Please provide a valid email address.",
        });
        return;
      }
    }

    if (
      contact_number !== undefined &&
      contact_number !== null &&
      typeof contact_number !== "string"
    ) {
      res.status(400).json({
        message: "Contact number must be a string or null.",
      });
      return;
    }

    if (
      address !== undefined &&
      address !== null &&
      typeof address !== "string"
    ) {
      res.status(400).json({
        message: "Address must be a string or null.",
      });
      return;
    }

    if (
      name === undefined &&
      surname === undefined &&
      email === undefined &&
      contact_number === undefined &&
      address === undefined
    ) {
      res.status(400).json({
        message: "Please provide at least one field to update.",
      });
      return;
    }

    const updatedUser = await updateUser(userId, {
      name,
      surname,
      email,
      contact_number,
      address,
    });

    if (!updatedUser) {
      res.status(404).json({
        message: "User profile not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("UPDATE MY PROFILE ERROR:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        message: "An account with this email already exists.",
      });
      return;
    }

    res.status(500).json({
      message: "Unable to update your profile.",
    });
  }
};

// Delete user (Admin only)
export const deleteUserById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !isValidUserId(id)) {
      res.status(400).json({
        message: "Please provide a valid user ID.",
      });
      return;
    }

    const userId = Number(id);
    const deleted = await deleteUser(userId);

    if (!deleted) {
      res.status(404).json({
        message: "User not found.",
      });
      return;
    }

    res.status(200).json({
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE USER ERROR:", error);

    res.status(500).json({
      message: "Unable to delete user.",
    });
  }
};
