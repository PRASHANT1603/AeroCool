import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import { Admin } from "../models/Admin.js";

const [name, emailArg, password] = process.argv.slice(2);
if (!name || !emailArg || !password) {
  console.error('Usage: npm run create-admin -- "Admin Name" admin@example.com "StrongPassword"');
  process.exit(1);
}
if (password.length < 12) {
  console.error("Use a password with at least 12 characters.");
  process.exit(1);
}

try {
  await connectDB();
  const email = emailArg.toLowerCase();
  const existing = await Admin.findOne({ email });
  if (existing) throw new Error("An admin with this email already exists.");
  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.create({ name, email, passwordHash, role: "admin" });
  console.log(`Admin created: ${email}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  process.exit();
}
