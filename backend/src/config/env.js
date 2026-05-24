import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS || 2000)
};