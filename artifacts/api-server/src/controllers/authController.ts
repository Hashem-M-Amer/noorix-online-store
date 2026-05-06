import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env["JWT_SECRET"] || process.env["SESSION_SECRET"] || "default_secret_change_me";

function signToken(id: string, role: string): string {
  return jwt.sign({ id, role }, JWT_SECRET, { expiresIn: "7d" });
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      res.status(400).json({ error: "Email already in use" });
      return;
    }
    const user = await User.create({ name, email, password, role: role || "customer" });
    const token = signToken(String(user._id), user.role);
    res.status(201).json({
      token,
      user: { _id: String(user._id), name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    req.log.error({ err }, "register error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const valid = await user.comparePassword(password);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const token = signToken(String(user._id), user.role);
    res.json({
      token,
      user: { _id: String(user._id), name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    req.log.error({ err }, "login error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }
    res.json({ user: { _id: String(user._id), name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    req.log.error({ err }, "getMe error");
    res.status(401).json({ error: "Unauthorized" });
  }
}

export async function getAllUsers(req: Request, res: Response): Promise<void> {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    req.log.error({ err }, "getAllUsers error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateUserRole(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!["admin", "customer"].includes(role)) {
      res.status(400).json({ error: "Invalid role" });
      return;
    }
    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-password");
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({ user });
  } catch (err) {
    req.log.error({ err }, "updateUserRole error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    req.log.error({ err }, "deleteUser error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateProfile(req: any, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const { name, email, password } = req.body;
    
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    if (name) user.name = name;
    if (email) {
      const existing = await User.findOne({ email, _id: { $ne: userId } });
      if (existing) {
        res.status(400).json({ error: "Email already in use" });
        return;
      }
      user.email = email;
    }
    if (password) user.password = password; // Mongoose middleware will hash this

    await user.save();
    
    res.json({ 
      user: { 
        _id: String(user._id), 
        name: user.name, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (err) {
    req.log.error({ err }, "updateProfile error");
    res.status(500).json({ error: "Internal server error" });
  }
}
