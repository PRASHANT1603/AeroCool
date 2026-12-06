import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: env.cookieSecure ? "none" : "lax",
  maxAge: 24 * 60 * 60 * 1000,
  path: "/"
});

export async function login(req, res) {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email: String(email).toLowerCase() }).select("+passwordHash");
  if (!admin || !admin.isActive || !(await bcrypt.compare(password, admin.passwordHash))) {
    throw new ApiError(401, "Invalid email or password");
  }
  admin.lastLoginAt = new Date();
  await admin.save();

  const token = jwt.sign({ sub: admin._id.toString(), role: admin.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  res.cookie(env.cookieName, token, cookieOptions());
  res.json({ success: true, data: { id: admin._id, name: admin.name, email: admin.email } });
}

export function logout(req, res) {
  res.clearCookie(env.cookieName, { httpOnly: true, secure: env.cookieSecure, sameSite: env.cookieSecure ? "none" : "lax", path: "/" });
  res.json({ success: true, message: "Logged out" });
}

export function me(req, res) {
  res.json({ success: true, data: req.admin });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select("+passwordHash");
  if (!(await bcrypt.compare(currentPassword, admin.passwordHash))) throw new ApiError(400, "Current password is incorrect");
  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  await admin.save();
  res.clearCookie(env.cookieName, { httpOnly: true, secure: env.cookieSecure, sameSite: env.cookieSecure ? "none" : "lax", path: "/" });
  res.json({ success: true, message: "Password changed. Please log in again." });
}
