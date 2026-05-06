import { ShieldCheck, Lock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const PAYMENT_METHODS = [
  { id: "visa", label: "Visa", bg: "#1A1F71", fg: "#fff", symbol: "VISA" },
  { id: "mastercard", label: "Mastercard", bg: "#EB001B", fg: "#fff", symbol: "MC" },
  { id: "mada", label: "مدى", bg: "#00695C", fg: "#fff", symbol: "مدى" },
  { id: "apple", label: "Apple Pay", bg: "#000", fg: "#fff", symbol: "" },
  { id: "stcpay", label: "STC Pay", bg: "#7B1FA2", fg: "#fff", symbol: "STC" },
  { id: "tabby", label: "Tabby", bg: "#3DBFB8", fg: "#fff", symbol: "تابي" },
];

export default function PaymentMethods() {
  const { lang } = useLanguage();
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
        </div>
        <span className="text-sm font-semibold text-foreground">
          {lang === "ar" ? "طرق الدفع المتاحة" : "Payment Methods"}
        </span>
        <Lock className="w-3.5 h-3.5 text-muted-foreground ms-auto" />
        <span className="text-xs text-muted-foreground">
          {lang === "ar" ? "دفع آمن ومشفر" : "Secure & Encrypted"}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {PAYMENT_METHODS.map((p) => (
          <div
            key={p.id}
            title={p.label}
            className="flex items-center justify-center rounded-lg px-3 py-1.5 text-xs font-bold min-w-[52px] h-8 shadow-sm select-none"
            style={{ backgroundColor: p.bg, color: p.fg }}
          >
            {p.id === "apple" ? (
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>
              </svg>
            ) : (
              p.symbol
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-2.5">
        {lang === "ar"
          ? "جميع المعاملات محمية بتشفير SSL 256-bit"
          : "All transactions protected by 256-bit SSL encryption"}
      </p>
    </div>
  );
}
