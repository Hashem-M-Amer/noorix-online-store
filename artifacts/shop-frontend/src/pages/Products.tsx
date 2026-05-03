import { useState, useEffect } from "react";
import { Link, useSearch } from "wouter";
import { Search, SlidersHorizontal, Package, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProducts, getGetProductsQueryKey } from "@workspace/api-client-react";

const CATEGORIES = ["Clothing", "Electronics", "Beauty", "Home"] as const;
const CATEGORY_LABELS: Record<string, string> = {
  Clothing: "ملابس",
  Electronics: "إلكترونيات",
  Beauty: "تجميل",
  Home: "منزل",
};

type Category = typeof CATEGORIES[number];

export default function Products() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">(
    (params.get("category") as Category) || "all"
  );
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const queryParams = {
    ...(category !== "all" ? { category } : {}),
    ...(search ? { search } : {}),
    ...(minPrice ? { minPrice: Number(minPrice) } : {}),
    ...(maxPrice ? { maxPrice: Number(maxPrice) } : {}),
  };

  const { data, isLoading } = useGetProducts(queryParams, {
    query: { queryKey: getGetProductsQueryKey(queryParams) },
  });

  const products = data?.products ?? [];

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
  };

  const hasFilters = search || category !== "all" || minPrice || maxPrice;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">جميع المنتجات</h1>
        <p className="text-muted-foreground mt-1">
          {isLoading ? "جاري التحميل..." : `${data?.total ?? 0} منتج`}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-2xl p-5 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">تصفية النتائج</span>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="mr-auto text-muted-foreground gap-1 h-7">
              <X className="w-3.5 h-3.5" /> مسح الفلاتر
            </Button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="ابحث عن منتج..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-9"
              data-testid="input-search"
            />
          </div>
          <Select value={category} onValueChange={(v) => setCategory(v as Category | "all")}>
            <SelectTrigger data-testid="select-category">
              <SelectValue placeholder="جميع الأقسام" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأقسام</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{CATEGORY_LABELS[c]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="number"
            placeholder="أقل سعر"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            data-testid="input-min-price"
          />
          <Input
            type="number"
            placeholder="أعلى سعر"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            data-testid="input-max-price"
          />
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setCategory("all")}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            category === "all"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
          data-testid="filter-all"
        >
          الكل
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              category === c
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
            data-testid={`filter-${c.toLowerCase()}`}
          >
            {CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
          <h3 className="text-lg font-semibold text-foreground mb-1">لا توجد منتجات</h3>
          <p className="text-muted-foreground">جرب تغيير معايير البحث أو الفلتر</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((product) => (
            <Link key={product._id} href={`/products/${product._id}`} data-testid={`card-product-${product._id}`}>
              <Card className="overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-200 hover:-translate-y-1 group h-full">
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
                    {CATEGORY_LABELS[product.category] ?? product.category}
                  </Badge>
                  {product.stock <= 5 && product.stock > 0 && (
                    <Badge variant="destructive" className="absolute top-2 left-2 text-xs">
                      آخر {product.stock} قطع
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4 flex flex-col gap-2">
                  <h3 className="font-semibold text-foreground line-clamp-1">{product.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{product.description}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-lg font-bold text-primary" data-testid={`text-price-${product._id}`}>
                      {product.price} ر.س
                    </span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      product.stock === 0
                        ? "bg-destructive/10 text-destructive"
                        : "bg-primary/10 text-primary"
                    }`}>
                      {product.stock === 0 ? "نفد" : "متاح"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
