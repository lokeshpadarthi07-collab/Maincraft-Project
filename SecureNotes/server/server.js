import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/db.js";
import app from "./app.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, ".env") });

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "your_long_random_secret") {
      throw new Error(
        "JWT_SECRET is missing or uses the default placeholder. Set a strong random JWT_SECRET in server/.env."
      );
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `SecureNotes API running in ${process.env.NODE_ENV || "development"} mode on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error(`Failed to start SecureNotes server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
