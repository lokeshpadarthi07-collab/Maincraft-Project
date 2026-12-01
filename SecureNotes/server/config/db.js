import mongoose from "mongoose";

const connectDB = async (uriOverride) => {
  const mongoUri = uriOverride || process.env.MONGO_URI;

  if (!mongoUri || mongoUri === "your_mongodb_connection_string") {
    throw new Error(
      "MONGO_URI is missing or not configured. Please set a valid MongoDB connection string in server/.env."
    );
  }

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

export default connectDB;
