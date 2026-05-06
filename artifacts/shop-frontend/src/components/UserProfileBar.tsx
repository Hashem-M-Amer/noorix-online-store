import { User, Crown, ShoppingBag, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";

export default function UserProfileBar() {
  const { user, isAdmin, logout } = useAuth();
  const { T, lang } = useLanguage();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative w-full bg-gradient-to-r from-primary/8 via-primary/5 to-transparent border-b border-primary/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-10">
          {/* Welcome */}
          <div className="flex items-center gap-2 text-sm">
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
              {initials}
            </div>
            <span className="text-muted-foreground">
              {lang === "ar" ? "مرحباً،" : "Welcome,"}
            </span>
            <span className="font-semibold text-foreground">{user.name}</span>
            {isAdmin && (
              <span className="flex items-center gap-1 text-xs bg-amber-400/15 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium border border-amber-400/20">
                <Crown className="w-2.5 h-2.5" />
                {lang === "ar" ? "مسؤول" : "Admin"}
              </span>
            )}
          </div>

          {/* Quick info */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="hidden sm:flex items-center gap-1">
              <ShoppingBag className="w-3 h-3" />
              {user.email}
            </span>
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              {lang === "ar" ? "حسابي" : "My Account"}
              <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute end-4 top-10 z-50 w-56 bg-card border border-border rounded-xl shadow-lg p-3 animate-in slide-in-from-top-2 duration-150">
          <div className="flex items-center gap-3 pb-3 border-b border-border mb-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
              {initials}
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground rounded-lg">
              <User className="w-3.5 h-3.5" />
              {lang === "ar" ? "الدور:" : "Role:"}
              <span className="text-foreground font-medium capitalize">
                {isAdmin ? (lang === "ar" ? "مسؤول" : "Admin") : (lang === "ar" ? "عميل" : "Customer")}
              </span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-border">
            <button
              onClick={() => { setOpen(false); logout(); }}
              className="w-full text-start px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
            >
              {T.nav.logout}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
