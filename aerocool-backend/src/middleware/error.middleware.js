import { ZodError } from "zod";
import { env } from "../config/env.js";

export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }))
    });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid resource ID" });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "A record with this value already exists" });
  }
  const status = err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status >= 500 && env.nodeEnv === "production" ? "Internal server error" : err.message,
    ...(err.details ? { details: err.details } : {})
  });
}
