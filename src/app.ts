import express from "express";
import { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import userRoutes from "./routes/user.routes";
import authRoutes from "./routes/auth.routes";
import { errorHandler } from "./middlewares/errorHandler";
import { notFoundMiddleware } from "./middlewares/notFound.middleware";
import ENV_CONFIG from "./config/env.config";
import bookingRoutes from "./routes/booking.routes";
import serviceRoutes from "./routes/service.routes";
import workerRoutes from "./routes/worker.routes";
import ratingRoutes from "./routes/rating.routes";
import rateLimit from "express-rate-limit";

const app = express();
app.use((req, res, next) => {
  const start = performance.now();
  res.on("finish", () => {
    if(process.env.NODE_ENV === "test") return;
    const ms = (performance.now() - start).toFixed(0);
    console.log(`${req.method} ${req.originalUrl} ${req.statusCode}
      ${ms}ms`);
  })
  next();
})
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  skip: () => process.env.NODE_ENV === "test",
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    status: "fail",
    success: false,
    message: "too many attempts, please try again later",
  },
});

if (ENV_CONFIG.node_env === "production") app.set("trust proxy", 1); // trust first proxy

app.use(
  cors({
    origin: ENV_CONFIG.allow_origin.split(",").map((origin) => origin.trim()),
  }),
);
app.use(helmet());
app.use(generalLimiter);

app.use(express.json({ limit: "1mb" }));
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    message: "server is up and running",
    status: "success",
    success: true,
  });
});

//! API routes
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/workers", workerRoutes);
app.use("/api/ratings", ratingRoutes);

//! path not found error middleware
app.use(notFoundMiddleware);

app.use(errorHandler);

export default app;
