
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { initializeDatabase } from "./services/databaseService.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.get("/", (_req, res) => {
  res.json({
    message: "Restaurant App API is running!",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "success",
    message: "Restaurant API is healthy.",
  });
});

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
