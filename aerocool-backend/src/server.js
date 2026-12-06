import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import app from "./app.js";

try {
  await connectDB();
  app.listen(env.port, () => console.log(`AeroCool API running on http://localhost:${env.port}`));
} catch (error) {
  console.error("Server startup failed:", error);
  process.exit(1);
}
