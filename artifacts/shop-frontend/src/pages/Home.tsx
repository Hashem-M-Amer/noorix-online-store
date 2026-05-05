import { Link } from "wouter";
import { ArrowRight, Package, ShoppingBag, Shirt, Smartphone, Sparkles, Home as HomeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetProducts, useGetProductStats, useGetCategoryCounts, useGetSiteSettings,
  getGetProductsQueryKey, getGetProductStatsQueryKey, getGetCategoryCountsQueryKey,
} from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Clothing: <Shirt className="w-5 h-5" />,
  Electronics: <Smartphone className="w-5 h-5" />,
  Beauty: <Sparkles className="w-5 h-5" />,
  Home: <HomeIcon className="w-5 h-5" />,
};

const CATEGORY_COLORS: Record<string, string> = {
  Clothing: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900",
  Electronics: "bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-900",
  Beauty: "bg-pink-50 text-pink-600 border-pink-100 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-900",
  Home: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900",
};

export default function Home() {
  const { T } = useLanguage();

  const { data: productsData, isLoading: loadingProducts } = useGetProducts(
    {},
    { query: { queryKey: getGetProductsQueryKey() } }
  );
  const { data: statsData, isLoading: loadingStats } = useGetProductStats({
    query: { queryKey: getGetProductStatsQueryKey() },
  });
  const { data: categoryData, isLoading: loadingCategories } = useGetCategoryCounts({
    query: { queryKey: getGetCategoryCountsQueryKey() },
  });
  const { data: settingsData } = useGetSiteSettings();

  const storeName = settingsData?.settings?.storeName ?? "متجرنا";
  const featuredProducts = productsData?.products?.slice(0, 4) ?? [];
  const CATEGORIES = ["Clothing", "Electronics", "Beauty", "Home"] as const;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/20 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="mb-4 bg-primary/10 text-primary border-primary/20">
              {T.home.badge}
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
              {T.home.heroTitle}{" "}
              <span className="text-primary">{T.home.heroHighlight}</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              {T.home.heroDesc}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild className="gap-2">
                <Link href="/products" data-testid="link-shop-now">
                  {T.home.shopNow} <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/products">{T.home.viewProducts}</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-5 pointer-events-none">
          <ShoppingBag className="w-full h-full" />
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {loadingStats ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))
            ) : (
              <>
                <div className="text-center" data-testid="stat-total-products">
                  <div className="text-3xl font-bold text-primary">{statsData?.totalProducts ?? 0}</div>
                  <div className="text-sm text-muted-foreground mt-1">{T.home.totalProducts}</div>
                </div>
                <div className="text-center" data-testid="stat-avg-price">
                  <div className="text-3xl font-bold text-primary">{statsData?.avgPrice?.toFixed(0) ?? 0} {T.general.currency}</div>
                  <div className="text-sm text-muted-foreground mt-1">{T.home.avgPrice}</div>
                </div>
                <div className="text-center" data-testid="stat-total-value">
                  <div className="text-3xl font-bold text-primary">{statsData?.totalValue?.toFixed(0) ?? 0}</div>
                  <div className="text-sm text-muted-foreground mt-1">{T.home.totalValue}</div>
                </div>
                <div className="text-center" data-testid="stat-low-stock">
                  <div className="text-3xl font-bold text-amber-500">{statsData?.lowStockCount ?? 0}</div>
                  <div className="text-sm text-muted-foreground mt-1">{T.home.lowStock}</div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{T.home.categoriesTitle}</h2>
            <p className="text-muted-foreground mt-1">{T.home.categoriesSubtitle}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {loadingCategories
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
            : CATEGORIES.map((cat) => {
                const count = categoryData?.counts?.find((c) => c.category === cat)?.count ?? 0;
                return (
                  <Link key={cat} href={`/products?category=${cat}`} data-testid={`link-category-${cat.toLowerCase()}`}>
                    <Card className={`border cursor-pointer hover:shadow-md transition-all duration-200 hover:-translate-y-1 ${CATEGORY_COLORS[cat]}`}>
                      <CardContent className="flex flex-col items-center justify-center p-6 gap-3">
                        <div className="w-12 h-12 rounded-xl bg-white/60 dark:bg-white/10 flex items-center justify-center shadow-sm">
                          {CATEGORY_ICONS[cat]}
                        </div>
                        <div className="text-center">
                          <div className="font-semibold">{T.categories[cat]}</div>
                          <div className="text-xs opacity-70 mt-0.5">{count} {T.products.count}</div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{T.home.featuredTitle}</h2>
            <p className="text-muted-foreground mt-1">{T.home.featuredSubtitle}</p>
          </div>
          <Button variant="outline" asChild size="sm">
            <Link href="/products" className="gap-1.5">
              {T.home.viewAll} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>{T.home.noProducts}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product) => (
              <Link key={product._id} href={`/products/${product._id}`} data-testid={`card-product-${product._id}`}>
                <Card className="overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-200 hover:-translate-y-1 group">
                  <div className="aspect-square bg-muted relative overflow-hidden">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-12 h-12 text-muted-foreground/30" />
                      </div>
                    )}
                    <Badge className="absolute top-2 right-2 bg-primary/90 text-primary-foreground text-xs">
                      {T.categories[product.category as keyof typeof T.categories] ?? product.category}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-foreground line-clamp-1 mb-1">{product.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{product.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-primary" data-testid={`text-price-${product._id}`}>
                        {product.price} {T.general.currency}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {product.stock > 0 ? `${product.stock} ${T.home.inStock}` : T.home.outOfStock}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Footer-like brand strip */}
      <section className="border-t border-border bg-muted/30 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} {storeName}
        </div>
      </section>
    </div>
  );
}
