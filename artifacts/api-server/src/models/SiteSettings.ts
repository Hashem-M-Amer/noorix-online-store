import mongoose, { Schema, Document } from "mongoose";

export interface ISiteSettings extends Document {
  storeName: { ar: string; en: string };
  aboutTitle: { ar: string; en: string };
  aboutContent: { ar: string; en: string };
  aboutMission: { ar: string; en: string };
  aboutValues: { ar: string; en: string };
  contactEmail: string;
  contactPhone: string;
  contactAddress: { ar: string; en: string };
  contactHours: { ar: string; en: string };
  contactWhatsapp: string;
  socialFacebook: string;
  socialInstagram: string;
  socialTwitter: string;
  socialLinkedin: string;
  socialGithub: string;
  socialBehance: string;
}

const SiteSettingsSchema = new Schema<ISiteSettings>({
  storeName: {
    ar: { type: String, default: "متجرنا" },
    en: { type: String, default: "Our Store" },
  },
  aboutTitle: {
    ar: { type: String, default: "من نحن" },
    en: { type: String, default: "About Us" },
  },
  aboutContent: {
    ar: { type: String, default: "نحن متجر إلكتروني متخصص في تقديم أفضل المنتجات بأسعار تنافسية وجودة عالية." },
    en: { type: String, default: "We are an e-commerce store specialized in providing the best products at competitive prices and high quality." },
  },
  aboutMission: {
    ar: { type: String, default: "توفير تجربة تسوق مريحة وآمنة لجميع عملائنا." },
    en: { type: String, default: "Providing a comfortable and safe shopping experience for all our customers." },
  },
  aboutValues: {
    ar: { type: String, default: "الجودة، الأمانة، خدمة العملاء، الابتكار." },
    en: { type: String, default: "Quality, Integrity, Customer Service, Innovation." },
  },
  contactEmail: { type: String, default: "info@store.com" },
  contactPhone: { type: String, default: "+966 50 000 0000" },
  contactAddress: {
    ar: { type: String, default: "الرياض، المملكة العربية السعودية" },
    en: { type: String, default: "Riyadh, Saudi Arabia" },
  },
  contactHours: {
    ar: { type: String, default: "الأحد - الخميس: 9ص - 6م" },
    en: { type: String, default: "Sunday - Thursday: 9am - 6pm" },
  },
  contactWhatsapp: { type: String, default: "" },
  socialFacebook: { type: String, default: "" },
  socialInstagram: { type: String, default: "" },
  socialTwitter: { type: String, default: "" },
  socialLinkedin: { type: String, default: "" },
  socialGithub: { type: String, default: "" },
  socialBehance: { type: String, default: "" },
});

const SiteSettings = mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);

export default SiteSettings;
