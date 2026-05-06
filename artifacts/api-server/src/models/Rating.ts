import mongoose, { Schema, Document } from "mongoose";

export interface IRating extends Document {
  productId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  userName: string;
  rating: number;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RatingSchema = new Schema<IRating>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "" },
  },
  { timestamps: true }
);

RatingSchema.index({ productId: 1 });
RatingSchema.index({ productId: 1, userId: 1 }, { unique: true });

const Rating = mongoose.model<IRating>("Rating", RatingSchema);
export default Rating;
