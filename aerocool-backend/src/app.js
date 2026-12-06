import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import enquiryRoutes from "./routes/enquiry.routes.js";
import { productRoutes, projectRoutes } from "./routes/catalog.routes.js";
import followUpRoutes from "./routes/followUp.routes.js";
import quotationRoutes from "./routes/quotation.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import { notFound, errorHandler } from "./middleware/error.middleware.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin: env.clientUrl.split(",").map(value => value.trim()),
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
if (env.nodeEnv !== "test") app.use(morgan("dev"));

app.get("/health", (req, res) => res.json({ success: true, service: "aerocool-api", time: new Date().toISOString() }));

const api = "/api/v1";
app.use(`${api}/auth`, authRoutes);
app.use(`${api}/enquiries`, enquiryRoutes);
app.use(`${api}/products`, productRoutes);
app.use(`${api}/projects`, projectRoutes);
app.use(`${api}/follow-ups`, followUpRoutes);
app.use(`${api}/quotations`, quotationRoutes);
app.use(`${api}/analytics`, analyticsRoutes);

app.use(notFound);
app.use(errorHandler);
export default app;
