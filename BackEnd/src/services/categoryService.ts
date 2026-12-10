
import { pool } from "../config/database.js";

export interface Category {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: Date;
}

export interface CreateCategoryInput {
  name: string;
  description?: string | null;
  image_url?: string | null;
}

export interface UpdateCategoryInput {
  name?: string;
  description?: string | null;
  image_url?: string | null;
  is_active?: boolean;
}

// Create category
export const createCategory = async (
  input: CreateCategoryInput
): Promise<Category> => {
  const { name, description, image_url } = input;

  const result = await pool.query<Category>(
    `INSERT INTO categories (name, description, image_url)
     VALUES ($1, $2, $3)
     RETURNING id, name, description, image_url, is_active, created_at`,
    [
      name.trim(),
      description?.trim() || null,
      image_url?.trim() || null,
    ]
  );

  const category = result.rows[0];

  if (!category) {
    throw new Error("Unable to create category.");
  }

  return category;
};

// Get all categories
export const findAllCategories = async (): Promise<Category[]> => {
  const result = await pool.query<Category>(
    `SELECT id, name, description, image_url, is_active, created_at
     FROM categories
     ORDER BY created_at DESC`
  );

  return result.rows;
};

// Get active categories
export const findActiveCategories = async (): Promise<Category[]> => {
  const result = await pool.query<Category>(
    `SELECT id, name, description, image_url, is_active, created_at
     FROM categories
     WHERE is_active = TRUE
     ORDER BY name ASC`
  );

  return result.rows;
};

// Get category by ID
export const findCategoryById = async (
  categoryId: string
): Promise<Category | null> => {
  const result = await pool.query<Category>(
    `SELECT id, name, description, image_url, is_active, created_at
     FROM categories
     WHERE id = $1`,
    [categoryId]
  );

  return result.rows[0] || null;
};

// Update category
export const updateCategory = async (
  categoryId: string,
  data: UpdateCategoryInput
): Promise<Category | null> => {
  const { name, description, image_url, is_active } = data;

  const result = await pool.query<Category>(
    `UPDATE categories
     SET
       name = COALESCE($1, name),
       description = CASE
         WHEN $2::boolean THEN $3
         ELSE description
       END,
       image_url = CASE
         WHEN $4::boolean THEN $5
         ELSE image_url
       END,
       is_active = COALESCE($6, is_active)
     WHERE id = $7
     RETURNING id, name, description, image_url, is_active, created_at`,
    [
      name?.trim() || null,
      description !== undefined,
      description?.trim() || null,
      image_url !== undefined,
      image_url?.trim() || null,
      is_active ?? null,
      categoryId,
    ]
  );

  return result.rows[0] || null;
};

// Delete category
export const deleteCategory = async (
  categoryId: string
): Promise<boolean> => {
  const result = await pool.query(
    `DELETE FROM categories WHERE id = $1`,
    [categoryId]
  );

  return (result.rowCount ?? 0) > 0;
};
