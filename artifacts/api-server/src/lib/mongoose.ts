import mongoose from "mongoose";
import { logger } from "./logger";

let isConnected = false;

const MONGO_OPTS = {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 30000,
  tls: true,
  tlsAllowInvalidCertificates: true,
};

async function tryConnect(): Promise<boolean> {
  const uri = process.env["MONGODB_URI"];
  if (!uri) {
    logger.error("MONGODB_URI environment variable is not set");
    return false;
  }

  try {
    await mongoose.connect(uri, MONGO_OPTS);
    isConnected = true;
    logger.info("Connected to MongoDB");
    return true;
  } catch (err) {
    logger.error({ err }, "Failed to connect to MongoDB — will retry in 15s");
    return false;
  }
}

export async function connectMongoDB(): Promise<void> {
  const success = await tryConnect();
  if (!success) {
    scheduleRetry();
  }
}

function scheduleRetry() {
  setTimeout(async () => {
    if (isConnected) return;
    const success = await tryConnect();
    if (!success) scheduleRetry();
  }, 15_000);
}

export function isMongoConnected(): boolean {
  return isConnected;
}
