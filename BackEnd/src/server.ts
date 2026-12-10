
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { initializeDatabase } from "./services/databaseService.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
<<<<<<< HEAD
import categoryRoutes from "./routes/categoryRoutes.js";

=======
>>>>>>> dev
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
<<<<<<< HEAD
=======
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
>>>>>>> dev

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);

// Root route
app.get("/", (_req, res) => {
  res.json({
    message: "Restaurant App API is running!",
  });
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "success",
    message: "Restaurant API is healthy.",
  });
});

// Start server
const startServer = async () => {
  try {
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
