import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ShoppingBag, User, LogOut, Shield, Moon, Sun, Globe, Menu, X, Settings, ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useCart } from "@/contexts/CartContext";
import { useGetSiteSettings } from "@workspace/api-client-react";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [location] = useLocation();
  const { T, lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { count } = useCart();

  const { data: settingsData } = useGetSiteSettings();
  const storeName = (settingsData?.settings?.storeName as any)?.[lang] ?? "متجرنا";

  const handleLogout = () => {
    logout();
    setLocation("/");
    setMobileOpen(false);
  };

  const navLinks = [
    { href: "/", label: T.nav.home },
    { href: "/products", label: T.nav.products },
    { href: "/about", label: T.nav.about },
    { href: "/contact", label: T.nav.contact },
  ];

  const isActive = (href: string) =>
    href === "/" ? location === "/" : location.startsWith(href);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center transition-transform group-hover:scale-105">
              <ShoppingBag className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground truncate max-w-[120px] sm:max-w-none">
              {storeName}
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                className={`text-sm font-medium flex items-center gap-1 transition-colors ${
                  isActive("/admin") ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                {T.nav.admin}
              </Link>
            )}
            {isAdmin && (
              <Link
                href="/settings"
                className={`text-sm font-medium flex items-center gap-1 transition-colors ${
                  isActive("/settings") ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                {T.nav.settings}
              </Link>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5">
            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="text-muted-foreground hover:text-foreground gap-1.5 hidden sm:flex"
              title={T.general.lang}
            >
              <Globe className="w-4 h-4" />
              <span className="text-xs font-medium">{T.general.lang}</span>
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="text-muted-foreground hover:text-foreground w-8 h-8"
              title={theme === "dark" ? T.general.lightMode : T.general.darkMode}
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>

            {/* Cart Button */}
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative w-9 h-9 text-muted-foreground hover:text-foreground">
                <ShoppingCart className="w-5 h-5" />
                {count > 0 && (
                  <span className="absolute -top-0.5 -end-0.5 w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center leading-none px-0.5">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </Button>
            </Link>

            {/* User section — desktop */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-sm">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-foreground font-medium hidden md:inline">{user.name}</span>
                  {isAdmin && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                      {T.general.adminBadge}
                    </span>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-muted-foreground hover:text-foreground gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden lg:inline">{T.nav.logout}</span>
                </Button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">{T.nav.login}</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">{T.nav.register}</Link>
                </Button>
              </div>
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden w-8 h-8"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background/98 backdrop-blur px-4 py-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.href) ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {/* Cart mobile */}
          <Link
            href="/cart"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            {lang === "ar" ? "السلة" : "Cart"}
            {count > 0 && (
              <span className="ms-auto text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full font-bold">
                {count}
              </span>
            )}
          </Link>

          {isAdmin && (
            <Link href="/admin" onClick={() => setMobileOpen(false)} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive("/admin") ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"}`}>
              <Shield className="w-4 h-4" />
              {T.nav.admin}
            </Link>
          )}
          {isAdmin && (
            <Link href="/settings" onClick={() => setMobileOpen(false)} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive("/settings") ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"}`}>
              <Settings className="w-4 h-4" />
              {T.nav.settings}
            </Link>
          )}

          <div className="border-t border-border pt-3 mt-3 space-y-1">
            <button
              onClick={() => { setLang(lang === "ar" ? "en" : "ar"); setMobileOpen(false); }}
              className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              <Globe className="w-4 h-4" />
              {T.general.lang}
            </button>

            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-2">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{user.name}</span>
                  {isAdmin && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{T.general.adminBadge}</span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  {T.nav.logout}
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Button variant="outline" size="sm" className="flex-1" asChild>
                  <Link href="/login" onClick={() => setMobileOpen(false)}>{T.nav.login}</Link>
                </Button>
                <Button size="sm" className="flex-1" asChild>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>{T.nav.register}</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
