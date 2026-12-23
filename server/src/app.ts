import express from "express";
import cors from "cors";
import helmet from "helmet";
import { prisma } from "./config/database";
import authRoutes from "./routes/auth.routes";
import productRoutes from "./routes/product.routes";
import cartRoutes from "./routes/cart.routes";
import orderRoutes from "./routes/order.routes";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json());

// HEALTH CHECK (used by the ALB target group)
app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "healthy", database: "connected" });
  } catch {
    res.status(503).json({ status: "unhealthy", database: "disconnected" });
  }
});

// VERSION (handy to check that a new deploy went out)
app.get("/api/version", (_req, res) => {
  res.json({ application: "ShopSphere", version: "1.0.0", deployment: "AWS ECS Fargate" });
});

// API ROUTES (each file in routes/ handles one part of the shop)
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

export default app;
