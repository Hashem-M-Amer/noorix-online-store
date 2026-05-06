import { Link } from "wouter";
import {
  Github, Linkedin, Twitter, Instagram, Facebook, ShoppingBag
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useGetSiteSettings } from "@workspace/api-client-react";

export default function Footer() {
  const { T, lang } = useLanguage();
  const { data: settingsData } = useGetSiteSettings();
  const storeName = (settingsData?.settings?.storeName as any)?.[lang] ?? "متجرنا";

  const s = settingsData?.settings;
  const socialLinks = [
    { icon: <Facebook className="w-4 h-4" />, href: s?.socialFacebook },
    { icon: <Instagram className="w-4 h-4" />, href: s?.socialInstagram },
    { icon: <Twitter className="w-4 h-4" />, href: s?.socialTwitter },
    { icon: <Linkedin className="w-4 h-4" />, href: s?.socialLinkedin },
    { icon: <span className="text-[10px] font-bold">Bē</span>, href: s?.socialBehance },
    { icon: <Github className="w-4 h-4" />, href: s?.socialGithub },
  ].filter(link => link.href && link.href !== "#" && link.href !== "");

  const navLinks = [
    { href: "/", label: T.nav.home },
    { href: "/about", label: T.nav.about },
    { href: "/products", label: T.nav.products },
    { href: "/contact", label: T.nav.contact },
  ];

  return (
    <footer className="bg-card border-t border-border mt-auto py-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-8">
          {/* Social Links */}
          <div className="flex items-center gap-3 order-3 md:order-1">
            {socialLinks.map((link, i) => (
              <a
                key={i}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl border border-border bg-accent/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent hover:border-primary/30 transition-all duration-300"
              >
                {link.icon}
              </a>
            ))}
          </div>

          {/* Nav Links */}
          <div className="flex flex-wrap justify-center items-center gap-6 order-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Logo Section */}
          <div className="flex items-center gap-4 order-1 md:order-3">
            <div className="text-right">
              <h3 className="text-xl font-bold tracking-tight text-foreground">{storeName}</h3>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">Online Store</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-accent border border-border flex items-center justify-center p-2.5">
              <ShoppingBag className="w-full h-full text-foreground/70" />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-muted-foreground order-2 md:order-1 text-center md:text-start">
            <p>
              {storeName} © {new Date().getFullYear()} | {lang === "ar" ? "جميع الحقوق محفوظة" : "All Rights Reserved"}
            </p>
          </div>

          <div className="text-xs text-muted-foreground flex items-center gap-2 order-1 md:order-2 bg-accent/50 px-4 py-2 rounded-full border border-border">
            <span className="opacity-60">{lang === "ar" ? "تم التطوير بواسطة:" : "Developed by:"}</span>
            <span className="font-bold text-foreground/80">{lang === "ar" ? "هاشم عامر" : "Hashim Amer"}</span>
            <span className="text-muted-foreground/20">|</span>
            <a href="tel:+967772670564" className="flex items-center gap-1.5 hover:text-foreground transition-colors group">
              <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <svg className="w-3 h-3 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <span dir="ltr" className="font-medium">+967 772 670 564</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
