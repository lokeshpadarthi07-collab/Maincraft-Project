import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const run = async () => {
  const email = process.argv[2]?.toLowerCase().trim();
  const password = process.argv[3];
  const name = process.argv[4] || "SecureNotes Admin";

  if (!email) {
    console.error("Usage: node scripts/createAdmin.js <email> [password] [name]");
    process.exit(1);
  }

  try {
    await connectDB();

    const existing = await User.findOne({ email });
    if (existing) {
      existing.role = "admin";
      await existing.save();
      console.log(`Promoted existing user "${existing.email}" to admin.`);
    } else {
      if (!password || password.length < 6) {
        console.error(
          "User does not exist yet. Provide a password (min 6 chars, with letters & numbers) to create a new admin user."
        );
        process.exit(1);
      }
      const admin = await User.create({
        name,
        email,
        password,
        role: "admin",
      });
      console.log(`Created new admin account: ${admin.email}`);
    }
  } catch (err) {
    console.error("Failed to create/promote admin:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
};

run();
