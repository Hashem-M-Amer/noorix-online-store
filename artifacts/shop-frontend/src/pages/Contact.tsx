import { Mail, Phone, MapPin, Clock, MessageCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetSiteSettings } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Contact() {
  const { T, lang } = useLanguage();
  const { data, isLoading } = useGetSiteSettings();
  const s = data?.settings;

  const contactItems = [
    {
      icon: Mail,
      label: T.contact.email,
      value: s?.contactEmail || "info@store.com",
      href: `mailto:${s?.contactEmail || "info@store.com"}`,
    },
    {
      icon: Phone,
      label: T.contact.phone,
      value: s?.contactPhone || "+966 50 000 0000",
      href: `tel:${s?.contactPhone || ""}`,
    },
    {
      icon: MapPin,
      label: T.contact.address,
      value: (s?.contactAddress as any)?.[lang] || (lang === "ar" ? "الرياض، المملكة العربية السعودية" : "Riyadh, Saudi Arabia"),
      href: null,
    },
    {
      icon: Clock,
      label: T.contact.hours,
      value: (s?.contactHours as any)?.[lang] || (lang === "ar" ? "الأحد - الخميس: 9ص - 6م" : "Sun - Thu: 9am - 6pm"),
      href: null,
    },
  ];

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-background to-accent/10 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <MessageCircle className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-3">{T.contact.title}</h1>
          <p className="text-lg text-muted-foreground">{T.contact.subtitle}</p>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {contactItems.map((item) => (
            <Card key={item.label} className="border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">{item.label}</p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="text-foreground font-medium hover:text-primary transition-colors"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="text-foreground font-medium">{item.value}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* WhatsApp CTA */}
        {s?.contactWhatsapp && (
          <div className="mt-8 text-center">
            <Button
              size="lg"
              className="gap-2 bg-green-600 hover:bg-green-700 text-white"
              onClick={() =>
                window.open(
                  `https://wa.me/${(s.contactWhatsapp ?? "").replace(/\D/g, "")}`,
                  "_blank"
                )
              }
            >
              <MessageCircle className="w-5 h-5" />
              {T.contact.whatsappBtn}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
