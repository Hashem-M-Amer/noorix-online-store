import { Link } from "wouter";
import { Heart, Target, Sparkles, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetSiteSettings } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function About() {
  const { T, lang } = useLanguage();
  const { data, isLoading } = useGetSiteSettings();
  const s = data?.settings;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-background to-accent/10 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Heart className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            {(s?.aboutTitle as any)?.[lang] || T.about.title}
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            {(s?.aboutContent as any)?.[lang] || (lang === "ar" ? "نحن متجر إلكتروني متخصص في تقديم أفضل المنتجات بأسعار تنافسية وجودة عالية." : "We are an online store specialized in providing the best products at competitive prices and high quality.")}
          </p>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-border">
            <CardContent className="p-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Target className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-3">{T.about.mission}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {(s?.aboutMission as any)?.[lang] || (lang === "ar" ? "توفير تجربة تسوق مريحة وآمنة لجميع عملائنا مع ضمان الجودة في كل منتج." : "Providing a convenient and secure shopping experience for all our customers with guaranteed quality in every product.")}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardContent className="p-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-3">{T.about.values}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {(s?.aboutValues as any)?.[lang] || (lang === "ar" ? "الجودة، الأمانة، خدمة العملاء، الابتكار المستمر لتقديم الأفضل دائماً." : "Quality, integrity, customer service, continuous innovation to always provide the best.")}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-card">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-3">{T.about.contactUs}</h2>
          <p className="text-muted-foreground mb-6">
            {s?.contactEmail || ""}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild className="gap-2">
              <Link href="/contact">
                {T.about.contactBtn} <ArrowLeft className="w-4 h-4" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/products">{T.nav.products}</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
