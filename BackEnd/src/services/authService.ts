
import bcrypt from "bcryptjs";
import { pool } from "../config/database.js";
import type {
  User,
  RegisterUserInput,
} from "../types/userTypes.js";

// Create a new user
export const createUser = async (
  input: RegisterUserInput
): Promise<User> => {
  const {
    name,
    surname,
    email,
    password,
    contact_number,
    address,
  } = input;

  const normalizedEmail = email.trim().toLowerCase();

  // Check if email already exists
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [normalizedEmail]
  );

  if (existingUser.rows.length > 0) {
    throw new Error("Email already registered");
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const result = await pool.query<User>(
      `INSERT INTO users
        (name, surname, email, password_hash, contact_number, address)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, surname, email, contact_number,
                 address, role, created_at, updated_at`,
      [
        name.trim(),
        surname.trim(),
        normalizedEmail,
        passwordHash,
        contact_number?.trim() || null,
        address?.trim() || null,
      ]
    );

    const user = result.rows[0];

    if (!user) {
      throw new Error("Unable to create user account");
    }

    return user;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("Email already registered");
    }

    throw error;
  }
};

// Verify user login credentials
export const verifyUserPassword = async (
  email: string,
  password: string
): Promise<User | null> => {
  const result = await pool.query<
    User & { password_hash: string }
  >(
    `SELECT id, name, surname, email, password_hash,
            contact_number, address, role, created_at, updated_at
     FROM users
     WHERE email = $1`,
    [email.trim().toLowerCase()]
  );

  const userRecord = result.rows[0];

  if (!userRecord) {
    return null;
  }

  // Compare entered password with stored password hash
  const passwordMatches = await bcrypt.compare(
    password,
    userRecord.password_hash
  );

  if (!passwordMatches) {
    return null;
  }

  // Remove password hash before returning user
  const {
    password_hash: _passwordHash,
    ...user
  } = userRecord;

  return user;
};
