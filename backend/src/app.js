import express from "express";
import cors from "cors";
import quoteRoutes from "./routes/quote.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { env } from "./config/env.js";
import postcodeRoutes from "./routes/postcode.routes.js";

const app = express();

app.use(
  cors({
    origin: env.frontendUrl
  })
);

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "shipping-rate-backend",
    message: "Backend is running"
  });
});

app.use("/api/postcode-search", postcodeRoutes);
app.use("/api/quotes", quoteRoutes);

app.use(errorHandler);

export default app;