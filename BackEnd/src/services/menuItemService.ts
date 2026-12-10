
import { pool } from "../config/database.js";

export interface MenuItem {
  id: number;
  category_id: number | null;
  name: string;
  description: string | null;
  price: string;
  image_url: string | null;
  is_available: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateMenuItemInput {
  category_id?: number | null;
  name: string;
  description?: string | null;
  price: number;
  image_url?: string | null;
}

export interface UpdateMenuItemInput {
  category_id?: number | null;
  name?: string;
  description?: string | null;
  price?: number;
  image_url?: string | null;
  is_available?: boolean;
}

// Create menu item
export const createMenuItem = async (
  input: CreateMenuItemInput
): Promise<MenuItem> => {
  const { category_id, name, description, price, image_url } = input;

  const result = await pool.query<MenuItem>(
    `INSERT INTO menu_items
      (category_id, name, description, price, image_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, category_id, name, description, price,
               image_url, is_available, created_at, updated_at`,
    [
      category_id ?? null,
      name.trim(),
      description?.trim() || null,
      price,
      image_url?.trim() || null,
    ]
  );

  const menuItem = result.rows[0];

  if (!menuItem) {
    throw new Error("Unable to create menu item.");
  }

  return menuItem;
};

// Get all menu items
export const findAllMenuItems = async (): Promise<MenuItem[]> => {
  const result = await pool.query<MenuItem>(
    `SELECT id, category_id, name, description, price,
            image_url, is_available, created_at, updated_at
     FROM menu_items
     ORDER BY created_at DESC`
  );

  return result.rows;
};

// Get available menu items
export const findAvailableMenuItems = async (): Promise<MenuItem[]> => {
  const result = await pool.query<MenuItem>(
    `SELECT id, category_id, name, description, price,
            image_url, is_available, created_at, updated_at
     FROM menu_items
     WHERE is_available = TRUE
     ORDER BY name ASC`
  );

  return result.rows;
};

// Get menu item by ID
export const findMenuItemById = async (
  menuItemId: number
): Promise<MenuItem | null> => {
  const result = await pool.query<MenuItem>(
    `SELECT id, category_id, name, description, price,
            image_url, is_available, created_at, updated_at
     FROM menu_items
     WHERE id = $1`,
    [menuItemId]
  );

  return result.rows[0] || null;
};

// Update menu item
export const updateMenuItem = async (
  menuItemId: number,
  data: UpdateMenuItemInput
): Promise<MenuItem | null> => {
  const {
    category_id,
    name,
    description,
    price,
    image_url,
    is_available,
  } = data;

  const result = await pool.query<MenuItem>(
    `UPDATE menu_items
     SET category_id = CASE WHEN $1::boolean THEN $2 ELSE category_id END,
         name = COALESCE($3, name),
         description = CASE WHEN $4::boolean THEN $5 ELSE description END,
         price = COALESCE($6, price),
         image_url = CASE WHEN $7::boolean THEN $8 ELSE image_url END,
         is_available = COALESCE($9, is_available),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $10
     RETURNING id, category_id, name, description, price,
               image_url, is_available, created_at, updated_at`,
    [
      category_id !== undefined,
      category_id ?? null,
      name?.trim() || null,
      description !== undefined,
      description?.trim() || null,
      price ?? null,
      image_url !== undefined,
      image_url?.trim() || null,
      is_available ?? null,
      menuItemId,
    ]
  );

  return result.rows[0] || null;
};

// Delete menu item
export const deleteMenuItem = async (
  menuItemId: number
): Promise<boolean> => {
  const result = await pool.query(
    `DELETE FROM menu_items WHERE id = $1`,
    [menuItemId]
  );

  return (result.rowCount ?? 0) > 0;
};
