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
  const { T, lang } = useLanguage();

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

  const featuredProducts = productsData?.products?.slice(0, 4) ?? [];
  const CATEGORIES = ["Clothing", "Electronics", "Beauty", "Home"] as const;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/30 border-b border-border/50">
        {/* Abstract shapes for premium feel */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -mr-64 -mt-64 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-teal-500/5 rounded-full blur-[80px] -ml-32 -mb-32" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest mb-6 animate-fade-in">
              <Sparkles className="w-3.5 h-3.5" />
              {T.home.badge}
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-foreground leading-[1.1] mb-8 tracking-tight">
              {T.home.heroTitle}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-teal-500">
                {T.home.heroHighlight}
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 leading-relaxed max-w-xl font-medium opacity-80">
              {T.home.heroDesc}
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" asChild className="h-14 px-10 rounded-2xl text-lg font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-all active:scale-95">
                <Link href="/products">
                  {T.home.shopNow} <ArrowRight className="w-5 h-5 ms-2" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-14 px-10 rounded-2xl text-lg font-bold border-border/50 hover:bg-accent/50 transition-all">
                <Link href="/products">{T.home.viewProducts}</Link>
              </Button>
            </div>
          </div>
        </div>
        
        <div className="absolute top-1/2 right-12 -translate-y-1/2 w-1/3 h-2/3 opacity-[0.03] dark:opacity-[0.05] pointer-events-none hidden lg:block rotate-12">
          <ShoppingBag className="w-full h-full" />
        </div>
      </section>

      {/* Modern Stats Section */}
      <section className="relative z-20 -mt-10 mb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { label: T.home.totalProducts, value: statsData?.totalProducts ?? 0, color: "text-blue-600", bg: "bg-blue-600/5" },
              { label: T.home.avgPrice, value: `${statsData?.avgPrice?.toFixed(0) ?? 0} ${T.general.currency}`, color: "text-teal-600", bg: "bg-teal-600/5" },
              { label: T.home.totalValue, value: statsData?.totalValue?.toFixed(0) ?? 0, color: "text-purple-600", bg: "bg-purple-600/5" },
              { label: T.home.lowStock, value: statsData?.lowStockCount ?? 0, color: "text-amber-500", bg: "bg-amber-500/5" },
            ].map((stat, i) => (
              <Card key={i} className="bg-card/80 backdrop-blur-md border-border shadow-xl rounded-3xl overflow-hidden group hover:border-primary/30 transition-all duration-500">
                <CardContent className="p-6 md:p-8 text-center relative">
                  <div className={`absolute top-0 left-0 w-full h-1 ${stat.bg.replace('/5', '/20')}`} />
                  {loadingStats ? (
                    <Skeleton className="h-10 w-20 mx-auto rounded-lg" />
                  ) : (
                    <>
                      <div className={`text-3xl md:text-4xl font-black mb-1 tabular-nums ${stat.color} group-hover:scale-110 transition-transform duration-500`}>
                        {stat.value}
                      </div>
                      <div className="text-[10px] md:text-xs font-black text-muted-foreground uppercase tracking-widest opacity-60">
                        {stat.label}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Premium Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-black text-foreground tracking-tight mb-2 uppercase">{T.home.categoriesTitle}</h2>
            <div className="h-1.5 w-24 bg-primary rounded-full mb-4" />
            <p className="text-muted-foreground font-medium text-lg">{T.home.categoriesSubtitle}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loadingCategories
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-[2.5rem]" />)
            : CATEGORIES.map((cat) => {
              const count = categoryData?.counts?.find((c) => c.category === cat)?.count ?? 0;
              return (
                <Link key={cat} href={`/products?category=${cat}`}>
                  <Card className={`group relative border-2 border-transparent cursor-pointer hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2 rounded-[2.5rem] overflow-hidden ${CATEGORY_COLORS[cat].split(' ').filter(c => !c.includes('dark:')).join(' ')}`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
                    <CardContent className="flex flex-col items-center justify-center p-10 gap-6 relative z-10">
                      <div className="w-20 h-20 rounded-[2rem] bg-white shadow-xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">
                        <div className="text-primary scale-125">{CATEGORY_ICONS[cat]}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-black mb-1 uppercase tracking-tight">{T.categories[cat]}</div>
                        <div className="text-xs font-bold opacity-60 uppercase tracking-widest">{count} {T.products.count}</div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-accent/5 rounded-[4rem] border border-border/50 my-10">
        <div className="flex items-center justify-between mb-12 px-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-black text-foreground tracking-tight uppercase">{T.home.featuredTitle}</h2>
            <p className="text-muted-foreground font-medium mt-2">{T.home.featuredSubtitle}</p>
          </div>
          <Button variant="outline" asChild className="rounded-2xl px-6 font-bold hover:bg-primary hover:text-white transition-all">
            <Link href="/products" className="gap-2">
              {T.home.viewAll} <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-96 rounded-[2rem]" />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-24 px-4">
            <Package className="w-24 h-24 mx-auto mb-6 opacity-10" />
            <p className="text-xl font-bold text-muted-foreground">{T.home.noProducts}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-4">
            {featuredProducts.map((product) => (
              <Link key={product._id} href={`/products/${product._id}`}>
                <Card className="overflow-hidden cursor-pointer border-border/50 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-2 rounded-[2rem] group bg-card">
                  <div className="aspect-[4/5] relative overflow-hidden">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={(product.name as any)[lang]}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-accent/20">
                        <Package className="w-16 h-16 text-muted-foreground/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Badge className="absolute top-4 right-4 bg-white/90 backdrop-blur-md text-primary font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full shadow-sm border-none">
                      {T.categories[product.category as keyof typeof T.categories] ?? product.category}
                    </Badge>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="font-black text-lg text-foreground line-clamp-1 mb-1 uppercase tracking-tight group-hover:text-primary transition-colors">{(product.name as any)[lang]}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 font-medium opacity-80 leading-relaxed">{(product.description as any)[lang]}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                      <span className="text-2xl font-black text-primary">
                        {product.price} <span className="text-xs font-bold opacity-70">{T.general.currency}</span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                          {product.stock > 0 ? T.home.inStock : T.home.outOfStock}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
