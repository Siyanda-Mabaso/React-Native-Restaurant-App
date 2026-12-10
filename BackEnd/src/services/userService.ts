
import { pool } from "../config/database.js";
import type { User } from "../types/userTypes.js";

// Get all users
export const findAllUsers = async (): Promise<User[]> => {
  const result = await pool.query<User>(
    `SELECT id, name, surname, email, contact_number,
            address, role, created_at, updated_at
     FROM users
     ORDER BY created_at DESC`
  );

  return result.rows;
};

// Find a user by ID
export const findUserById = async (
  userId: number
): Promise<User | null> => {
  const result = await pool.query<User>(
    `SELECT id, name, surname, email, contact_number,
            address, role, created_at, updated_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  return result.rows[0] || null;
};

// Update a user
export const updateUser = async (
  userId: number,
  data: {
    name?: string;
    surname?: string;
    email?: string;
    contact_number?: string | null;
    address?: string | null;
    role?: "customer" | "admin";
  }
): Promise<User | null> => {
  const {
    name,
    surname,
    email,
    contact_number,
    address,
    role,
  } = data;

  const result = await pool.query<User>(
    `UPDATE users
     SET
       name = COALESCE($1, name),
       surname = COALESCE($2, surname),
       email = COALESCE($3, email),
       contact_number = CASE
         WHEN $4::boolean THEN $5
         ELSE contact_number
       END,
       address = CASE
         WHEN $6::boolean THEN $7
         ELSE address
       END,
       role = COALESCE($8, role),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $9
     RETURNING id, name, surname, email, contact_number,
               address, role, created_at, updated_at`,
    [
      name?.trim() || null,
      surname?.trim() || null,
      email?.trim().toLowerCase() || null,
      contact_number !== undefined,
      contact_number?.trim() || null,
      address !== undefined,
      address?.trim() || null,
      role || null,
      userId,
    ]
  );

  return result.rows[0] || null;
};

// Delete a user
export const deleteUser = async (
  userId: number
): Promise<boolean> => {
  const result = await pool.query(
    "DELETE FROM users WHERE id = $1",
    [userId]
  );

  return (result.rowCount ?? 0) > 0;
};
