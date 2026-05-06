import { ShieldCheck, Lock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const PAYMENT_METHODS = [
  {
    id: "visa",
    label: "Visa",
    bg: "#1A1F71",
    render: () => (
      <span className="text-white text-sm font-black italic tracking-wider">VISA</span>
    ),
  },
  {
    id: "mastercard",
    label: "Mastercard",
    bg: "#252525",
    render: () => (
      <div className="flex items-center">
        <div className="w-5 h-5 rounded-full bg-red-500 opacity-90" />
        <div className="w-5 h-5 rounded-full bg-amber-400 opacity-90 -ms-2.5" />
      </div>
    ),
  },
  {
    id: "paypal",
    label: "PayPal",
    bg: "#003087",
    render: () => (
      <span className="text-white text-xs font-bold tracking-tight">PayPal</span>
    ),
  },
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
          {lang === "ar" ? "دفع آمن" : "Secure Pay"}
        </span>
      </div>
      <div className="flex gap-2">
        {PAYMENT_METHODS.map((p) => (
          <div
            key={p.id}
            title={p.label}
            className="flex items-center justify-center rounded-lg px-3 py-1.5 h-9 min-w-[64px] shadow-sm select-none"
            style={{ backgroundColor: p.bg }}
          >
            {p.render()}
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
