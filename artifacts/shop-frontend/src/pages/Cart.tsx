import { Link } from "wouter";
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Cart() {
  const { items, total, removeItem, updateQuantity, count } = useCart();
  const { T, lang } = useLanguage();

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-5">
          <ShoppingCart className="w-10 h-10 text-muted-foreground/40" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          {lang === "ar" ? "سلتك فارغة" : "Your cart is empty"}
        </h2>
        <p className="text-muted-foreground mb-6 max-w-sm">
          {lang === "ar"
            ? "لم تضف أي منتجات بعد. ابدأ التسوق الآن!"
            : "You haven't added any products yet. Start shopping now!"}
        </p>
        <Button asChild className="gap-2">
          <Link href="/products">
            <ShoppingCart className="w-4 h-4" />
            {lang === "ar" ? "تصفح المنتجات" : "Browse Products"}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <ShoppingCart className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">
          {lang === "ar" ? "سلة التسوق" : "Shopping Cart"}
        </h1>
        <span className="text-sm text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">
          {count} {lang === "ar" ? "منتج" : "items"}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items list */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="bg-card border border-border rounded-2xl p-4 flex gap-4 items-start hover:border-primary/20 transition-colors"
            >
              {/* Image */}
              <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-muted">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-8 h-8 text-muted-foreground/30" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground truncate">{item.name}</h3>
                <p className="text-primary font-bold mt-1">
                  {item.price.toLocaleString()} {T.general.currency}
                </p>

                {/* Quantity control */}
                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="w-7 h-7 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-8 text-center font-semibold text-sm">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    className="w-7 h-7 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <span className="text-xs text-muted-foreground ms-1">
                    {lang === "ar" ? `(${item.stock} متاح)` : `(${item.stock} available)`}
                  </span>
                </div>
              </div>

              {/* Subtotal + remove */}
              <div className="text-end shrink-0">
                <p className="font-bold text-foreground text-sm">
                  {(item.price * item.quantity).toLocaleString()} {T.general.currency}
                </p>
                <button
                  onClick={() => removeItem(item._id)}
                  className="mt-3 text-destructive hover:bg-destructive/10 rounded-lg p-1.5 transition-colors"
                  title={lang === "ar" ? "حذف" : "Remove"}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border rounded-2xl p-6 sticky top-24">
            <h2 className="text-lg font-bold text-foreground mb-5">
              {lang === "ar" ? "ملخص الطلب" : "Order Summary"}
            </h2>

            <div className="space-y-3 text-sm">
              {items.map((item) => (
                <div key={item._id} className="flex justify-between text-muted-foreground">
                  <span className="truncate max-w-[60%]">{item.name} × {item.quantity}</span>
                  <span>{(item.price * item.quantity).toLocaleString()} {T.general.currency}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border my-4 pt-4">
              <div className="flex justify-between font-bold text-foreground text-base">
                <span>{lang === "ar" ? "الإجمالي" : "Total"}</span>
                <span className="text-primary">{total.toLocaleString()} {T.general.currency}</span>
              </div>
            </div>

            <Button className="w-full gap-2 h-11 mt-2" asChild>
              <Link href="/checkout">
                {lang === "ar" ? "إتمام الشراء" : "Proceed to Checkout"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full mt-2" asChild>
              <Link href="/products">
                {lang === "ar" ? "مواصلة التسوق" : "Continue Shopping"}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
