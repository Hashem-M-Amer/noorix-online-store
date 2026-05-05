import { Request, Response } from "express";
import Product from "../models/Product.js";

export async function getProducts(req: Request, res: Response): Promise<void> {
  try {
    const { category, minPrice, maxPrice, search } = req.query;
    const filter: Record<string, unknown> = {};

    if (category) filter["category"] = category;
    if (minPrice || maxPrice) {
      filter["price"] = {};
      if (minPrice) (filter["price"] as Record<string, number>)["$gte"] = Number(minPrice);
      if (maxPrice) (filter["price"] as Record<string, number>)["$lte"] = Number(maxPrice);
    }
    if (search) {
      filter["$text"] = { $search: search as string };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ products, total: products.length });
  } catch (err) {
    req.log.error({ err }, "getProducts error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getProduct(req: Request, res: Response): Promise<void> {
  try {
    const product = await Product.findById(req.params["id"]);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json({ product });
  } catch (err) {
    req.log.error({ err }, "getProduct error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function createProduct(req: Request, res: Response): Promise<void> {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ product });
  } catch (err) {
    req.log.error({ err }, "createProduct error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateProduct(req: Request, res: Response): Promise<void> {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params["id"],
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json({ product });
  } catch (err) {
    req.log.error({ err }, "updateProduct error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteProduct(req: Request, res: Response): Promise<void> {
  try {
    const product = await Product.findByIdAndDelete(req.params["id"]);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    req.log.error({ err }, "deleteProduct error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getProductStats(req: Request, res: Response): Promise<void> {
  try {
    const [stats] = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalValue: { $sum: { $multiply: ["$price", "$stock"] } },
          avgPrice: { $avg: "$price" },
          lowStockCount: { $sum: { $cond: [{ $lte: ["$stock", 5] }, 1, 0] } },
        },
      },
    ]);
    res.json({
      totalProducts: stats?.totalProducts ?? 0,
      totalValue: stats?.totalValue ?? 0,
      avgPrice: stats?.avgPrice ?? 0,
      lowStockCount: stats?.lowStockCount ?? 0,
    });
  } catch (err) {
    req.log.error({ err }, "getProductStats error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getCategoryCounts(req: Request, res: Response): Promise<void> {
  try {
    const counts = await Product.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $project: { _id: 0, category: "$_id", count: 1 } },
    ]);
    res.json({ counts });
  } catch (err) {
    req.log.error({ err }, "getCategoryCounts error");
    res.status(500).json({ error: "Internal server error" });
  }
}
