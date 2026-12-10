 
import type { Request, Response } from "express";

import {
  createMenuItem,
  findAllMenuItems,
  findAvailableMenuItems,
  findMenuItemById,
  updateMenuItem,
  deleteMenuItem,
} from "../services/menuItemService.js";

// Validate numeric menu item ID
const isValidMenuItemId = (
  id: string | string[] | undefined
): boolean => {
  return (
    typeof id === "string" &&
    /^\d+$/.test(id) &&
    Number.isSafeInteger(Number(id)) &&
    Number(id) > 0
  );
}; 
// Validate category ID
const isValidCategoryId = (id: unknown): boolean => {
  return (
    typeof id === "number" &&
    Number.isSafeInteger(id) &&
    id > 0
  );
};

// Create menu item (Admin only)
export const addMenuItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      category_id,
      name,
      description,
      price,
      image_url,
    } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      res.status(400).json({
        message: "Menu item name is required.",
      });
      return;
    }

    if (
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      res.status(400).json({
        message: "Price must be a valid non-negative number.",
      });
      return;
    }

    if (
      category_id !== undefined &&
      category_id !== null &&
      !isValidCategoryId(category_id)
    ) {
      res.status(400).json({
        message: "Category ID must be a positive integer.",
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

    const menuItem = await createMenuItem({
      category_id,
      name,
      description,
      price,
      image_url,
    });

    res.status(201).json({
      message: "Menu item created successfully.",
      menuItem,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      res.status(400).json({
        message: "The selected category does not exist.",
      });
      return;
    }

    console.error("Create menu item error:", error);

    res.status(500).json({
      message: "Unable to create menu item.",
    });
  }
};

// Get all menu items (Admin only)
export const getAllMenuItems = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const menuItems = await findAllMenuItems();

    res.status(200).json({
      message: "Menu items retrieved successfully.",
      count: menuItems.length,
      menuItems,
    });
  } catch (error) {
    console.error("Get menu items error:", error);

    res.status(500).json({
      message: "Unable to retrieve menu items.",
    });
  }
};

// Get available menu items (Public)
export const getAvailableMenuItems = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const menuItems = await findAvailableMenuItems();

    res.status(200).json({
      message: "Available menu items retrieved successfully.",
      count: menuItems.length,
      menuItems,
    });
  } catch (error) {
    console.error("Get available menu items error:", error);

    res.status(500).json({
      message: "Unable to retrieve available menu items.",
    });
  }
};

// Get menu item by ID (Public)
export const getMenuItemById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!isValidMenuItemId(id)) {
      res.status(400).json({
        message: "Invalid menu item ID.",
      });
      return;
    }

    const menuItem = await findMenuItemById(Number(id));

    if (!menuItem) {
      res.status(404).json({
        message: "Menu item not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Menu item retrieved successfully.",
      menuItem,
    });
  } catch (error) {
    console.error("Get menu item error:", error);

    res.status(500).json({
      message: "Unable to retrieve menu item.",
    });
  }
};

// Update menu item (Admin only)
export const editMenuItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!isValidMenuItemId(id)) {
      res.status(400).json({
        message: "Invalid menu item ID.",
      });
      return;
    }

    const {
      category_id,
      name,
      description,
      price,
      image_url,
      is_available,
    } = req.body;

    if (
      category_id === undefined &&
      name === undefined &&
      description === undefined &&
      price === undefined &&
      image_url === undefined &&
      is_available === undefined
    ) {
      res.status(400).json({
        message: "At least one field must be provided for updating.",
      });
      return;
    }

    if (
      category_id !== undefined &&
      category_id !== null &&
      !isValidCategoryId(category_id)
    ) {
      res.status(400).json({
        message: "Category ID must be a positive integer or null.",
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
      price !== undefined &&
      (
        typeof price !== "number" ||
        !Number.isFinite(price) ||
        price < 0
      )
    ) {
      res.status(400).json({
        message: "Price must be a valid non-negative number.",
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
      is_available !== undefined &&
      typeof is_available !== "boolean"
    ) {
      res.status(400).json({
        message: "is_available must be true or false.",
      });
      return;
    }

    const menuItem = await updateMenuItem(Number(id), {
      category_id,
      name,
      description,
      price,
      image_url,
      is_available,
    });

    if (!menuItem) {
      res.status(404).json({
        message: "Menu item not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Menu item updated successfully.",
      menuItem,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      res.status(400).json({
        message: "The selected category does not exist.",
      });
      return;
    }

    console.error("Update menu item error:", error);

    res.status(500).json({
      message: "Unable to update menu item.",
    });
  }
};

// Delete menu item (Admin only)
export const removeMenuItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!isValidMenuItemId(id)) {
      res.status(400).json({
        message: "Invalid menu item ID.",
      });
      return;
    }

    const deleted = await deleteMenuItem(Number(id));

    if (!deleted) {
      res.status(404).json({
        message: "Menu item not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Menu item deleted successfully.",
    });
  } catch (error) {
    console.error("Delete menu item error:", error);

    res.status(500).json({
      message: "Unable to delete menu item.",
    });
  }
};
