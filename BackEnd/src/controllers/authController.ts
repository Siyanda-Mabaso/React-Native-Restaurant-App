
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

import {
  createUser,
  verifyUserPassword,
} from "../services/authService.js";

// Register a new user
export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      name,
      surname,
      email,
      password,
      contact_number,
      address,
    } = req.body;

    // Validate required fields
    if (!name || !surname || !email || !password) {
      res.status(400).json({
        message: "Please provide name, surname, email and password.",
      });
      return;
    }

    // Validate field types
    if (
      typeof name !== "string" ||
      typeof surname !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      res.status(400).json({
        message: "Invalid input. Please check your registration details.",
      });
      return;
    }

    // Validate empty fields
    if (
      !name.trim() ||
      !surname.trim() ||
      !email.trim() ||
      !password.trim()
    ) {
      res.status(400).json({
        message: "Fields cannot be empty.",
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      res.status(400).json({
        message: "Please provide a valid email address.",
      });
      return;
    }

    // Validate password length
    if (password.length < 8) {
      res.status(400).json({
        message: "Password must be at least 8 characters long.",
      });
      return;
    }

    const user = await createUser({
      name,
      surname,
      email,
      password,
      contact_number:
        typeof contact_number === "string"
          ? contact_number
          : undefined,
      address:
        typeof address === "string"
          ? address
          : undefined,
    });

    res.status(201).json({
      message: "Account created successfully.",
      user,
    });
  } catch (error) {
    console.error("REGISTRATION ERROR:", error);

    if (
      error instanceof Error &&
      error.message === "Email already registered"
    ) {
      res.status(409).json({
        message: "An account with this email already exists.",
      });
      return;
    }

    res.status(500).json({
      message: "Unable to register account.",
    });
  }
};

// Login an existing user
export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      res.status(400).json({
        message: "Please provide email and password.",
      });
      return;
    }

    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      res.status(400).json({
        message: "Invalid email or password.",
      });
      return;
    }

    if (!email.trim() || !password.trim()) {
      res.status(400).json({
        message: "Email and password cannot be empty.",
      });
      return;
    }

    // Verify user credentials
    const user = await verifyUserPassword(email, password);

    if (!user) {
      res.status(401).json({
        message: "Invalid email or password.",
      });
      return;
    }

    // Check JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (
      !jwtSecret ||
      jwtSecret === "replace_with_a_long_random_secret"
    ) {
      res.status(500).json({
        message: "JWT secret is not configured correctly.",
      });
      return;
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      jwtSecret,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful.",
      token,
      user,
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    res.status(500).json({
      message: "Unable to log in.",
    });
  }
};
