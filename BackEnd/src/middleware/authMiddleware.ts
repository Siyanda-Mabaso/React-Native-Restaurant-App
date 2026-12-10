
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface JwtPayload {
  userId: number;
  email: string;
  role: "customer" | "admin";
}

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: "customer" | "admin";
  };
}
<<<<<<< HEAD
// Protect routes by verifying the JWT token
=======

// Protect routes using JWT authentication
>>>>>>> dev
export const protect = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        message: "Access denied. Please log in.",
      });
      return;
    }

    const token = authHeader.split(" ")[1];
    const jwtSecret = process.env.JWT_SECRET;

    if (!token || !jwtSecret) {
      res.status(401).json({
        message: "Invalid authentication token.",
      });
      return;
    }

    const decoded = jwt.verify(token, jwtSecret);

<<<<<<< HEAD
  if (
  typeof decoded === "string" ||
  typeof decoded.userId !== "number" ||
  typeof decoded.email !== "string" ||
  (decoded.role !== "customer" && decoded.role !== "admin")
) {
  res.status(401).json({
    message: "Invalid authentication token.",
  });
  return;
}
=======
    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "number" ||
      typeof decoded.email !== "string" ||
      (decoded.role !== "customer" && decoded.role !== "admin")
    ) {
      res.status(401).json({
        message: "Invalid authentication token.",
      });
      return;
    }
>>>>>>> dev

    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch {
    res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
};

// Allow admin-only routes
export const adminOnly = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      message: "Please log in first.",
    });
    return;
  }

  if (req.user.role !== "admin") {
    res.status(403).json({
      message: "Access denied. Admin privileges required.",
    });
    return;
  }

  next();
};
