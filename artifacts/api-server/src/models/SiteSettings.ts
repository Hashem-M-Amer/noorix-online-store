import mongoose, { Schema, Document } from "mongoose";

export interface ISiteSettings extends Document {
  storeName: string;
  aboutTitle: string;
  aboutContent: string;
  aboutMission: string;
  aboutValues: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactHours: string;
  contactWhatsapp: string;
}

const SiteSettingsSchema = new Schema<ISiteSettings>({
  storeName: { type: String, default: "متجرنا" },
  aboutTitle: { type: String, default: "من نحن" },
  aboutContent: { type: String, default: "نحن متجر إلكتروني متخصص في تقديم أفضل المنتجات بأسعار تنافسية وجودة عالية." },
  aboutMission: { type: String, default: "توفير تجربة تسوق مريحة وآمنة لجميع عملائنا." },
  aboutValues: { type: String, default: "الجودة، الأمانة، خدمة العملاء، الابتكار." },
  contactEmail: { type: String, default: "info@store.com" },
  contactPhone: { type: String, default: "+966 50 000 0000" },
  contactAddress: { type: String, default: "الرياض، المملكة العربية السعودية" },
  contactHours: { type: String, default: "الأحد - الخميس: 9ص - 6م" },
  contactWhatsapp: { type: String, default: "+966 50 000 0000" },
});

const SiteSettings = mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);

export default SiteSettings;
