import { Request, Response } from "express";
import SiteSettings from "../models/SiteSettings.js";

export async function getSiteSettings(req: Request, res: Response): Promise<void> {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    res.json({ settings });
  } catch (err) {
    req.log.error({ err }, "getSiteSettings error");
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateSiteSettings(req: Request, res: Response): Promise<void> {
  try {
    console.log("Updating settings with body:", req.body);
    const settings = await SiteSettings.findOneAndUpdate(
      {},
      { $set: req.body },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ settings });
  } catch (err) {
    req.log.error({ err }, "updateSiteSettings error");
    res.status(500).json({ error: "Internal server error" });
  }
}
