import { useParams, Link } from "wouter";
import { ArrowRight, Package, Layers, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";
  const { T } = useLanguage();

  const { data, isLoading, isError } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) },
  });

  const product = data?.product;

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-destructive/40" />
        <h2 className="text-xl font-semibold text-foreground mb-2">{T.detail.notFound}</h2>
        <p className="text-muted-foreground mb-6">{T.detail.notFoundDesc}</p>
        <Button asChild>
          <Link href="/products">{T.detail.back}</Link>
        </Button>
      </div>
    );
  }

  const specs = product.specifications as Record<string, string> | undefined;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Button variant="ghost" size="sm" asChild className="mb-6 gap-1.5 text-muted-foreground">
        <Link href="/products">
          <ArrowRight className="w-4 h-4" /> {T.detail.back}
        </Link>
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="aspect-square bg-muted rounded-2xl overflow-hidden">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
              data-testid="img-product"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="w-20 h-20 text-muted-foreground/20" />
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
                {product.stock === 0
                  ? T.detail.outOfStock
                  : `${product.stock} ${T.detail.inStock}`}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-product-name">
              {product.name}
            </h1>
          </div>

          <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">
            {product.description}
          </p>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-primary" data-testid="text-product-price">
              {product.price}
            </span>
            <span className="text-xl text-muted-foreground">{T.detail.currency}</span>
          </div>

          {/* Specs table */}
          {specs && Object.keys(specs).length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-foreground">{T.detail.specs}</h3>
              </div>
              <div className="bg-muted/50 rounded-xl overflow-hidden border border-border">
                <table className="w-full text-sm">
                  <tbody>
                    {Object.entries(specs).map(([key, val], i) => (
                      <tr key={key} className={i % 2 === 0 ? "bg-background/50" : ""}>
                        <td className="px-4 py-2.5 font-medium text-foreground border-b border-border last:border-0 w-1/3">
                          {key}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground border-b border-border last:border-0">
                          {String(val)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Extra images */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 flex-wrap">
              {product.images.slice(1).map((img, i) => (
                <div key={i} className="w-16 h-16 rounded-lg overflow-hidden border border-border">
                  <img src={img} alt={`${product.name} ${i + 2}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
