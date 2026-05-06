import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreditCard, Lock, ShoppingBag, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { countries } from "@/data/countries";
import { Link } from "wouter";

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  address: z.string().min(5),
  city: z.string().min(2),
  country: z.string().min(1),
  paymentMethod: z.enum(["visa", "mastercard", "paypal"]),
  cardNumber: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCvv: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface PaymentOption {
  id: "visa" | "mastercard" | "paypal";
  label: string;
  bg: string;
  color: string;
  symbol?: string;
  font?: string;
  circles?: boolean;
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: "visa",
    label: "Visa",
    bg: "#1A1F71",
    color: "#fff",
    symbol: "VISA",
    font: "italic font-black tracking-wider",
  },
  {
    id: "mastercard",
    label: "Mastercard",
    bg: "#252525",
    color: "#fff",
    circles: true,
  },
  {
    id: "paypal",
    label: "PayPal",
    bg: "#003087",
    color: "#fff",
    symbol: "PayPal",
  },
];

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { T, lang } = useLanguage();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.name ?? "",
      email: user?.email ?? "",
      phone: "",
      address: "",
      city: "",
      country: "",
      paymentMethod: "visa",
      cardNumber: "",
      cardExpiry: "",
      cardCvv: "",
    },
  });

  const selectedPayment = form.watch("paymentMethod");

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <ShoppingBag className="w-16 h-16 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">
          {lang === "ar" ? "سلتك فارغة" : "Cart is empty"}
        </h2>
        <Button asChild className="mt-4">
          <Link href="/products">{lang === "ar" ? "تسوق الآن" : "Shop Now"}</Link>
        </Button>
      </div>
    );
  }

  const onSubmit = async (values: FormData) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1800));
    const orderNum = `ORD-${Date.now().toString().slice(-6)}`;
    clearCart();
    setLocation(`/order-success?order=${orderNum}&method=${values.paymentMethod}&total=${total}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-8">
        <Link href="/cart" className="hover:text-foreground transition-colors">
          {lang === "ar" ? "السلة" : "Cart"}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
        <span className="text-foreground font-medium">{lang === "ar" ? "إتمام الشراء" : "Checkout"}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Form — 3 cols */}
        <div className="lg:col-span-3">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Shipping info */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h2 className="font-bold text-foreground text-base mb-5 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">1</span>
                  {lang === "ar" ? "بيانات الشحن" : "Shipping Information"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField control={form.control} name="fullName" render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>{lang === "ar" ? "الاسم الكامل" : "Full Name"}</FormLabel>
                      <FormControl><Input placeholder={lang === "ar" ? "أحمد محمد" : "John Smith"} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{lang === "ar" ? "البريد الإلكتروني" : "Email"}</FormLabel>
                      <FormControl><Input type="email" placeholder="email@example.com" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{lang === "ar" ? "رقم الهاتف" : "Phone"}</FormLabel>
                      <FormControl><Input placeholder="+966 5x xxx xxxx" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="address" render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>{lang === "ar" ? "عنوان الشحن" : "Shipping Address"}</FormLabel>
                      <FormControl><Input placeholder={lang === "ar" ? "شارع الملك فهد، حي العليا" : "123 Main St, Apt 4B"} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{lang === "ar" ? "المدينة" : "City"}</FormLabel>
                      <FormControl><Input placeholder={lang === "ar" ? "الرياض" : "Riyadh"} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{lang === "ar" ? "الدولة" : "Country"}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder={lang === "ar" ? "اختر الدولة" : "Select country"} /></SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-60">
                          {countries.map((c) => (
                            <SelectItem key={c.code} value={c.code}>
                              {lang === "ar" ? c.nameAr : c.nameEn}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              {/* Payment method */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h2 className="font-bold text-foreground text-base mb-5 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">2</span>
                  {lang === "ar" ? "طريقة الدفع" : "Payment Method"}
                </h2>

                <FormField control={form.control} name="paymentMethod" render={({ field }) => (
                  <FormItem>
                    <div className="grid grid-cols-3 gap-3">
                      {PAYMENT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => field.onChange(opt.id)}
                          className={`relative rounded-xl p-3 border-2 transition-all flex flex-col items-center gap-2 ${
                            field.value === opt.id
                              ? "border-primary shadow-md shadow-primary/20"
                              : "border-border hover:border-primary/30"
                          }`}
                        >
                          {/* Payment badge */}
                          <div
                            className="w-full h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: opt.bg }}
                          >
                            {opt.id === "mastercard" ? (
                              <div className="flex">
                                <div className="w-6 h-6 rounded-full bg-red-500 opacity-90" />
                                <div className="w-6 h-6 rounded-full bg-amber-400 opacity-90 -ms-3" />
                              </div>
                            ) : (
                              <span
                                className={`text-sm font-bold ${opt.font ?? ""}`}
                                style={{ color: opt.color }}
                              >
                                {opt.symbol ?? opt.label}
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-medium text-foreground">{opt.label}</span>
                          {field.value === opt.id && (
                            <div className="absolute top-1.5 end-1.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                              <span className="text-primary-foreground text-[8px] font-bold">✓</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* Card details (for Visa/MC) */}
                {(selectedPayment === "visa" || selectedPayment === "mastercard") && (
                  <div className="mt-5 space-y-4 p-4 bg-muted/40 rounded-xl border border-border">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-1">
                      <CreditCard className="w-4 h-4 text-primary" />
                      {lang === "ar" ? "بيانات البطاقة" : "Card Details"}
                    </div>
                    <FormField control={form.control} name="cardNumber" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-muted-foreground">{lang === "ar" ? "رقم البطاقة" : "Card Number"}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="0000 0000 0000 0000"
                            maxLength={19}
                            className="font-mono"
                            {...field}
                            onChange={(e) => {
                              const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                              const formatted = v.replace(/(.{4})/g, "$1 ").trim();
                              field.onChange(formatted);
                            }}
                          />
                        </FormControl>
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-3">
                      <FormField control={form.control} name="cardExpiry" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-muted-foreground">{lang === "ar" ? "تاريخ الانتهاء" : "Expiry"}</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="MM/YY"
                              maxLength={5}
                              className="font-mono"
                              {...field}
                              onChange={(e) => {
                                let v = e.target.value.replace(/\D/g, "");
                                if (v.length >= 2) v = v.slice(0, 2) + "/" + v.slice(2, 4);
                                field.onChange(v);
                              }}
                            />
                          </FormControl>
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="cardCvv" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-muted-foreground">CVV</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="•••"
                              type="password"
                              maxLength={3}
                              className="font-mono"
                              {...field}
                              onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 3))}
                            />
                          </FormControl>
                        </FormItem>
                      )} />
                    </div>
                  </div>
                )}

                {/* PayPal notice */}
                {selectedPayment === "paypal" && (
                  <div className="mt-5 p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
                    <span className="text-lg">ℹ️</span>
                    {lang === "ar"
                      ? "ستُوجَّه إلى PayPal لإتمام الدفع بأمان."
                      : "You'll be redirected to PayPal to complete your payment securely."}
                  </div>
                )}
              </div>

              {/* Submit */}
              <Button type="submit" className="w-full h-12 text-base gap-2" disabled={loading}>
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    {lang === "ar" ? "جاري معالجة الدفع..." : "Processing payment..."}
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    {lang === "ar" ? `ادفع ${total.toLocaleString()} ${T.general.currency}` : `Pay ${total.toLocaleString()} ${T.general.currency}`}
                  </>
                )}
              </Button>
              <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                <Lock className="w-3 h-3" />
                {lang === "ar" ? "جميع المعاملات محمية بتشفير SSL 256-bit" : "All transactions protected by 256-bit SSL encryption"}
              </p>
            </form>
          </Form>
        </div>

        {/* Order summary — 2 cols */}
        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-2xl p-6 sticky top-24">
            <h2 className="font-bold text-foreground mb-4">
              {lang === "ar" ? "ملخص الطلب" : "Order Summary"}
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {items.map((item) => (
                <div key={item._id} className="flex gap-3 items-center">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted shrink-0">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5 text-muted-foreground/30" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">× {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-foreground shrink-0">
                    {(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-border mt-4 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{lang === "ar" ? "المجموع الفرعي" : "Subtotal"}</span>
                <span>{total.toLocaleString()} {T.general.currency}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{lang === "ar" ? "الشحن" : "Shipping"}</span>
                <span className="text-emerald-500 font-medium">{lang === "ar" ? "مجاني" : "Free"}</span>
              </div>
              <div className="flex justify-between font-bold text-foreground text-base pt-2 border-t border-border">
                <span>{lang === "ar" ? "الإجمالي" : "Total"}</span>
                <span className="text-primary">{total.toLocaleString()} {T.general.currency}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
