
import type { Request, Response } from "express";

import {
  createCategory,
  findAllCategories,
  findActiveCategories,
  findCategoryById,
  updateCategory,
  deleteCategory,
} from "../services/categoryService.js";

// Validate numeric category ID
const isValidCategoryId = (id: string): boolean => {
  return /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0;
};

// Create category (Admin only)
export const addCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, description, image_url } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      res.status(400).json({
        message: "Category name is required.",
      });
      return;
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      res.status(400).json({
        message: "Description must be a string or null.",
      });
      return;
    }

    if (
      image_url !== undefined &&
      image_url !== null &&
      typeof image_url !== "string"
    ) {
      res.status(400).json({
        message: "Image URL must be a string or null.",
      });
      return;
    }

    const category = await createCategory({
      name,
      description,
      image_url,
    });

    res.status(201).json({
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    console.error("CREATE CATEGORY ERROR:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        message: "A category with this name already exists.",
      });
      return;
    }

    res.status(500).json({
      message: "Unable to create category.",
    });
  }
};

// Get all categories (Admin)
export const getAllCategories = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const categories = await findAllCategories();

    res.status(200).json({
      message: "Categories retrieved successfully.",
      categories,
    });
  } catch (error) {
    console.error("GET CATEGORIES ERROR:", error);

    res.status(500).json({
      message: "Unable to retrieve categories.",
    });
  }
};

// Get active categories (Public)
export const getActiveCategories = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const categories = await findActiveCategories();

    res.status(200).json({
      message: "Active categories retrieved successfully.",
      categories,
    });
  } catch (error) {
    console.error("GET ACTIVE CATEGORIES ERROR:", error);

    res.status(500).json({
      message: "Unable to retrieve active categories.",
    });
  }
};

// Get category by ID (Public)
export const getCategoryById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !isValidCategoryId(id)) {
      res.status(400).json({
        message: "Please provide a valid numeric category ID.",
      });
      return;
    }

    const category = await findCategoryById(Number(id));

    if (!category) {
      res.status(404).json({
        message: "Category not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Category retrieved successfully.",
      category,
    });
  } catch (error) {
    console.error("GET CATEGORY ERROR:", error);

    res.status(500).json({
      message: "Unable to retrieve category.",
    });
  }
};

// Update category (Admin only)
export const editCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !isValidCategoryId(id)) {
      res.status(400).json({
        message: "Please provide a valid numeric category ID.",
      });
      return;
    }

    const {
      name,
      description,
      image_url,
      is_active,
    } = req.body;

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      res.status(400).json({
        message: "Category name must be a non-empty string.",
      });
      return;
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      res.status(400).json({
        message: "Description must be a string or null.",
      });
      return;
    }

    if (
      image_url !== undefined &&
      image_url !== null &&
      typeof image_url !== "string"
    ) {
      res.status(400).json({
        message: "Image URL must be a string or null.",
      });
      return;
    }

    if (
      is_active !== undefined &&
      typeof is_active !== "boolean"
    ) {
      res.status(400).json({
        message: "is_active must be true or false.",
      });
      return;
    }

    if (
      name === undefined &&
      description === undefined &&
      image_url === undefined &&
      is_active === undefined
    ) {
      res.status(400).json({
        message: "Please provide at least one field to update.",
      });
      return;
    }

    const category = await updateCategory(Number(id), {
      name,
      description,
      image_url,
      is_active,
    });

    if (!category) {
      res.status(404).json({
        message: "Category not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    console.error("UPDATE CATEGORY ERROR:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        message: "A category with this name already exists.",
      });
      return;
    }

    res.status(500).json({
      message: "Unable to update category.",
    });
  }
};

// Delete category (Admin only)
export const removeCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !isValidCategoryId(id)) {
      res.status(400).json({
        message: "Please provide a valid numeric category ID.",
      });
      return;
    }

    const deleted = await deleteCategory(Number(id));

    if (!deleted) {
      res.status(404).json({
        message: "Category not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE CATEGORY ERROR:", error);

    res.status(500).json({
      message: "Unable to delete category.",
    });
  }
};
