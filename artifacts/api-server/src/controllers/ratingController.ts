import { Request, Response } from "express";
import Rating from "../models/Rating.js";
import mongoose from "mongoose";

export async function getProductRatings(req: Request, res: Response): Promise<void> {
  try {
    const { productId } = req.params;
    const ratings = await Rating.find({ productId }).sort({ createdAt: -1 });
    const avgRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
        : 0;
    res.json({ ratings, avgRating: Math.round(avgRating * 10) / 10, totalRatings: ratings.length });
  } catch (err) {
    req.log.error({ err }, "getProductRatings error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function createRating(req: Request, res: Response): Promise<void> {
  try {
    const { productId } = req.params;
    const user = (req as Request & { user?: { _id: mongoose.Types.ObjectId; name: string } }).user;
    if (!user) { res.status(401).json({ error: "Unauthorized" }); return; }

    const { rating, comment } = req.body as { rating: number; comment?: string };

    const existing = await Rating.findOneAndUpdate(
      { productId, userId: user._id },
      { rating, comment: comment ?? "", userName: user.name },
      { upsert: true, new: true }
    );
    res.status(201).json({ rating: existing });
  } catch (err) {
    req.log.error({ err }, "createRating error");
    res.status(500).json({ error: "Internal server error" });
  }
}
