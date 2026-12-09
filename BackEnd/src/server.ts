
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { testDatabaseConnection } from "./config/database.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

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
    await testDatabaseConnection();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch {
    console.error("Server startup failed.");
    process.exit(1);
  }
};

startServer();
