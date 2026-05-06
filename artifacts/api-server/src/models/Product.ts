import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  price: number;
  stock: number;
  category: "Clothing" | "Electronics" | "Beauty" | "Home";
  images: string[];
  specifications: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      ar: { type: String, required: true, trim: true },
      en: { type: String, required: true, trim: true },
    },
    description: {
      ar: { type: String, required: true },
      en: { type: String, required: true },
    },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    category: {
      type: String,
      required: true,
      enum: ["Clothing", "Electronics", "Beauty", "Home"],
    },
    images: { type: [String], default: [] },
    specifications: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

ProductSchema.index({ category: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ "name.ar": "text", "name.en": "text", "description.ar": "text", "description.en": "text" });

const Product = mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
