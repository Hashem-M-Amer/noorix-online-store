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
    <div className="rounded-2xl border border-border bg-card/50 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
        </div>
        <span className="text-sm font-black text-foreground uppercase tracking-wide">
          {lang === "ar" ? "طرق الدفع المتاحة" : "Accepted Payments"}
        </span>
        <div className="ms-auto flex items-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-full">
          <Lock className="w-3 h-3 text-emerald-500" />
          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
            {lang === "ar" ? "آمن" : "Secure"}
          </span>
        </div>
      </div>
      <div className="flex gap-3 flex-wrap">
        {PAYMENT_METHODS.map((p) => (
          <div
            key={p.id}
            title={p.label}
            className="flex items-center justify-center rounded-xl px-4 py-2 h-10 min-w-[72px] shadow-md select-none transition-transform hover:scale-105"
            style={{ backgroundColor: p.bg }}
          >
            {p.render()}
          </div>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground mt-3 font-medium opacity-60 uppercase tracking-widest">
        {lang === "ar"
          ? "جميع المعاملات محمية بتشفير SSL 256-bit"
          : "All transactions protected by 256-bit SSL encryption"}
      </p>
    </div>
  );
}
