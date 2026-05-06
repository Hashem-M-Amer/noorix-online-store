import { useState } from "react";
import { useParams, Link } from "wouter";
import { ArrowRight, Package, Layers, AlertCircle, Star, MessageSquare, ShoppingCart, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  useGetProduct, getGetProductQueryKey,
  useGetProductRatings, getGetProductRatingsQueryKey,
  useCreateRating,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import StarRating from "@/components/StarRating";
import PaymentMethods from "@/components/PaymentMethods";

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";
  const { T, lang } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { addItem, isInCart } = useCart();

  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState("");

  const { data, isLoading, isError } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) },
  });
  const { data: ratingsData, isLoading: loadingRatings } = useGetProductRatings(id, {
    query: { enabled: !!id, queryKey: getGetProductRatingsQueryKey(id) },
  });

  const createRating = useCreateRating({
    mutation: {
      onSuccess: () => {
        toast({ title: lang === "ar" ? "تم إرسال تقييمك بنجاح" : "Rating submitted!" });
        queryClient.invalidateQueries({ queryKey: getGetProductRatingsQueryKey(id) });
        setMyRating(0);
        setMyComment("");
      },
      onError: () => toast({ title: T.general.error, variant: "destructive" }),
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" /><Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data?.product) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-destructive/40" />
        <h2 className="text-xl font-semibold mb-2">{T.detail.notFound}</h2>
        <p className="text-muted-foreground mb-6">{T.detail.notFoundDesc}</p>
        <Button asChild><Link href="/products">{T.detail.back}</Link></Button>
      </div>
    );
  }

  const product = data.product;
  const rawSpecs = product.specifications as Record<string, any> | undefined;
  const specs = (rawSpecs?.[lang] || rawSpecs) as Record<string, string> | undefined;
  const ratings = ratingsData?.ratings ?? [];
  const avgRating = ratingsData?.avgRating ?? 0;
  const totalRatings = ratingsData?.totalRatings ?? 0;

  const submitRating = () => {
    if (!myRating) return;
    createRating.mutate({ productId: id, data: { rating: myRating, comment: myComment } });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Button variant="ghost" size="sm" asChild className="mb-6 gap-1.5 text-muted-foreground">
        <Link href="/products"><ArrowRight className="w-4 h-4" /> {T.detail.back}</Link>
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Image */}
        <div>
          <div className="aspect-square bg-accent/20 rounded-[2.5rem] overflow-hidden ring-2 ring-border shadow-2xl">
            {product.images?.[0] ? (
              <img src={product.images[0]} alt={(product.name as any)[lang]} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="w-24 h-24 text-muted-foreground/10" />
              </div>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 mt-4 flex-wrap">
              {product.images.slice(1).map((img, i) => (
                <div key={i} className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-border hover:border-primary/40 transition-colors cursor-pointer">
                  <img src={img} alt={`${i + 2}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className="bg-primary/10 text-primary border-primary/20">
                {T.categories[product.category as keyof typeof T.categories] ?? product.category}
              </Badge>
              <Badge variant={product.stock === 0 ? "destructive" : "secondary"}>
                {product.stock === 0 ? T.detail.outOfStock : `${product.stock} ${T.detail.inStock}`}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">{(product.name as any)[lang]}</h1>

            {/* Rating summary */}
            {!loadingRatings && totalRatings > 0 && (
              <div className="flex items-center gap-2 mb-1">
                <StarRating value={Math.round(avgRating)} readonly size="sm" />
                <span className="text-sm font-semibold text-foreground">{avgRating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">({totalRatings} {lang === "ar" ? "تقييم" : "reviews"})</span>
              </div>
            )}
          </div>

          <p className="text-muted-foreground leading-relaxed font-medium">{(product.description as any)[lang]}</p>

          <div className="flex items-baseline gap-2 p-4 bg-primary/5 rounded-2xl border border-primary/10">
            <span className="text-5xl font-black text-primary">{product.price}</span>
            <span className="text-xl text-muted-foreground font-bold">{T.detail.currency}</span>
          </div>

          {/* Add to Cart */}
          <div className="flex gap-3">
            <Button
              size="lg"
              className="flex-1 gap-2 h-14 text-base rounded-2xl font-black shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
              disabled={product.stock === 0 || isInCart(product._id)}
              onClick={() => {
                addItem({
                  _id: product._id,
                  name: (product.name as any)[lang],
                  price: product.price,
                  image: product.images?.[0],
                  stock: product.stock,
                });
                toast({
                  title: lang === "ar" ? "أُضيف للسلة ✓" : "Added to cart ✓",
                  description: (product.name as any)[lang],
                });
              }}
            >
              {isInCart(product._id) ? (
                <><Check className="w-5 h-5" /> {lang === "ar" ? "في السلة" : "In Cart"}</>
              ) : product.stock === 0 ? (
                T.detail.outOfStock
              ) : (
                <><ShoppingCart className="w-5 h-5" /> {lang === "ar" ? "أضف للسلة" : "Add to Cart"}</>
              )}
            </Button>
          </div>

          {/* Specs */}
          {specs && Object.keys(specs).length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-primary" />
                <h3 className="font-black text-foreground uppercase tracking-wide text-sm">{T.detail.specs}</h3>
              </div>
              <div className="bg-card rounded-2xl overflow-hidden border border-border shadow-sm">
                <table className="w-full text-sm">
                  <tbody>
                    {Object.entries(specs).map(([key, val], i) => (
                      <tr key={key} className={`border-b border-border last:border-0 ${i % 2 === 0 ? "bg-accent/20" : ""}`}>
                        <td className="px-5 py-3 font-black text-foreground w-1/3 text-[11px] uppercase tracking-widest">{key}</td>
                        <td className="px-5 py-3 text-muted-foreground font-medium">{String(val)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payment Methods */}
          <PaymentMethods />
        </div>
      </div>

      {/* Ratings Section */}
      <div className="mt-14">
        <div className="flex items-center gap-2 mb-6">
          <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
          <h2 className="text-xl font-bold text-foreground">
            {lang === "ar" ? "التقييمات والمراجعات" : "Ratings & Reviews"}
          </h2>
          {totalRatings > 0 && (
            <Badge variant="secondary" className="ms-2">{totalRatings}</Badge>
          )}
        </div>

        {/* Add rating */}
        {user ? (
          <Card className="mb-8 border-border">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-foreground">
                  {lang === "ar" ? "أضف تقييمك" : "Add Your Review"}
                </h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    {lang === "ar" ? "تقييمك" : "Your Rating"}
                  </label>
                  <StarRating value={myRating} onChange={setMyRating} size="lg" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    {lang === "ar" ? "تعليقك (اختياري)" : "Comment (optional)"}
                  </label>
                  <Textarea
                    value={myComment}
                    onChange={(e) => setMyComment(e.target.value)}
                    placeholder={lang === "ar" ? "شاركنا رأيك في هذا المنتج..." : "Share your thoughts about this product..."}
                    rows={3}
                  />
                </div>
                <Button onClick={submitRating} disabled={!myRating || createRating.isPending} className="gap-2">
                  <Star className="w-4 h-4" />
                  {createRating.isPending
                    ? (lang === "ar" ? "جاري الإرسال..." : "Submitting...")
                    : (lang === "ar" ? "إرسال التقييم" : "Submit Review")}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-8 border-dashed border-border bg-muted/30">
            <CardContent className="p-5 text-center">
              <p className="text-muted-foreground text-sm mb-3">
                {lang === "ar" ? "سجّل دخولك لإضافة تقييمك" : "Login to add your review"}
              </p>
              <Button variant="outline" size="sm" asChild>
                <Link href="/login">{T.nav.login}</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Reviews list */}
        {loadingRatings ? (
          <div className="space-y-3">
            {[1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        ) : ratings.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <Star className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p>{lang === "ar" ? "لا توجد تقييمات بعد. كن أول من يقيّم!" : "No reviews yet. Be the first!"}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {ratings.map((r) => (
              <Card key={r._id} className="border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                        {r.userName?.[0]?.toUpperCase() ?? "؟"}
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{r.userName}</p>
                        <StarRating value={r.rating} readonly size="sm" />
                      </div>
                    </div>
                    {r.createdAt && (
                      <span className="text-xs text-muted-foreground">
                        {new Date(r.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US")}
                      </span>
                    )}
                  </div>
                  {r.comment && <p className="text-sm text-muted-foreground mt-2">{r.comment}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
