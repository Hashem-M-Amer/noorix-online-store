import { useEffect, useState } from "react";
import { Link } from "wouter";
import { CheckCircle, ShoppingBag, Package, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export default function OrderSuccess() {
  const { lang, T } = useLanguage();
  const [params, setParams] = useState({ order: "", method: "", total: "" });

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setParams({
      order: q.get("order") ?? `ORD-${Date.now().toString().slice(-6)}`,
      method: q.get("method") ?? "visa",
      total: q.get("total") ?? "0",
    });
  }, []);

  const methodLabels: Record<string, string> = {
    visa: "Visa",
    mastercard: "Mastercard",
    paypal: "PayPal",
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">
        {/* Success Icon */}
        <div className="relative w-24 h-24 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full bg-emerald-500/10 animate-ping" />
          <div className="relative w-24 h-24 rounded-full bg-emerald-500/15 flex items-center justify-center">
            <CheckCircle className="w-12 h-12 text-emerald-500" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-2">
          {lang === "ar" ? "تم الطلب بنجاح! 🎉" : "Order Placed! 🎉"}
        </h1>
        <p className="text-muted-foreground mb-8">
          {lang === "ar"
            ? "شكراً لك على طلبك. سيتم التواصل معك قريباً لتأكيد الشحن."
            : "Thank you for your order. We'll contact you soon to confirm shipment."}
        </p>

        {/* Order details card */}
        <div className="bg-card border border-border rounded-2xl p-6 text-start mb-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-border">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{lang === "ar" ? "رقم الطلب" : "Order Number"}</p>
              <p className="font-bold text-foreground font-mono">{params.order}</p>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CreditCard className="w-4 h-4" />
              {lang === "ar" ? "طريقة الدفع" : "Payment Method"}
            </div>
            <span className="font-semibold text-foreground">{methodLabels[params.method] ?? params.method}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{lang === "ar" ? "إجمالي الطلب" : "Order Total"}</span>
            <span className="font-bold text-primary text-base">
              {Number(params.total).toLocaleString()} {T.general.currency}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{lang === "ar" ? "الشحن" : "Shipping"}</span>
            <span className="text-emerald-500 font-medium">{lang === "ar" ? "مجاني" : "Free"}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild className="flex-1 gap-2">
            <Link href="/products">
              <ShoppingBag className="w-4 h-4" />
              {lang === "ar" ? "مواصلة التسوق" : "Continue Shopping"}
            </Link>
          </Button>
          <Button variant="outline" asChild className="flex-1">
            <Link href="/">{lang === "ar" ? "الرئيسية" : "Home"}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
