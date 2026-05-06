import { useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { Settings as SettingsIcon, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useGetSiteSettings, useUpdateSiteSettings, getGetSiteSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";

type LocalizedField = { ar: string; en: string };

type SettingsForm = {
  storeName: LocalizedField;
  aboutTitle: LocalizedField;
  aboutContent: LocalizedField;
  aboutMission: LocalizedField;
  aboutValues: LocalizedField;
  contactEmail: string;
  contactPhone: string;
  contactAddress: LocalizedField;
  contactHours: LocalizedField;
  contactWhatsapp: string;
  socialFacebook: string;
  socialInstagram: string;
  socialTwitter: string;
  socialLinkedin: string;
  socialGithub: string;
  socialBehance: string;
};

export default function Settings() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { T, lang } = useLanguage();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetSiteSettings({
    query: { queryKey: getGetSiteSettingsQueryKey() },
  });

  const form = useForm<SettingsForm>({
    defaultValues: {
      storeName: { ar: "", en: "" },
      aboutTitle: { ar: "", en: "" },
      aboutContent: { ar: "", en: "" },
      aboutMission: { ar: "", en: "" },
      aboutValues: { ar: "", en: "" },
      contactEmail: "",
      contactPhone: "",
      contactAddress: { ar: "", en: "" },
      contactHours: { ar: "", en: "" },
      contactWhatsapp: "",
      socialFacebook: "",
      socialInstagram: "",
      socialTwitter: "",
      socialLinkedin: "",
      socialGithub: "",
      socialBehance: "",
    },
  });

  useEffect(() => {
    if (data?.settings) {
      const s = data.settings;
      form.reset({
        storeName: s.storeName || { ar: "", en: "" },
        aboutTitle: s.aboutTitle || { ar: "", en: "" },
        aboutContent: s.aboutContent || { ar: "", en: "" },
        aboutMission: s.aboutMission || { ar: "", en: "" },
        aboutValues: s.aboutValues || { ar: "", en: "" },
        contactEmail: s.contactEmail ?? "",
        contactPhone: s.contactPhone ?? "",
        contactAddress: s.contactAddress || { ar: "", en: "" },
        contactHours: s.contactHours || { ar: "", en: "" },
        contactWhatsapp: s.contactWhatsapp ?? "",
        socialFacebook: s.socialFacebook ?? "",
        socialInstagram: s.socialInstagram ?? "",
        socialTwitter: s.socialTwitter ?? "",
        socialLinkedin: s.socialLinkedin ?? "",
        socialGithub: s.socialGithub ?? "",
        socialBehance: s.socialBehance ?? "",
      });
    }
  }, [data, form]);

  const updateSettings = useUpdateSiteSettings({
    mutation: {
      onSuccess: () => {
        toast({ title: T.settings.savedSuccess });
        queryClient.invalidateQueries({ queryKey: getGetSiteSettingsQueryKey() });
      },
      onError: () => toast({ title: T.settings.saveError, variant: "destructive" }),
    },
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) { setLocation("/login"); return null; }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
        <h2 className="text-xl font-semibold mb-2">{T.settings.unauthorized}</h2>
        <p className="text-muted-foreground">{T.settings.unauthorizedDesc}</p>
      </div>
    );
  }

  const onSubmit = (values: SettingsForm) => {
    updateSettings.mutate({ data: values });
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Premium Header */}
      <div className="flex items-center gap-4 mb-10 p-6 bg-card border border-border rounded-3xl shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-teal-600 flex items-center justify-center shadow-lg shadow-primary/20 flex-shrink-0">
          <SettingsIcon className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{T.settings.title}</h1>
          <p className="text-sm text-muted-foreground font-medium mt-0.5">{T.settings.subtitle}</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Store Info */}
          <Card className="border-border shadow-sm rounded-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-teal-500 to-primary" />
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-black uppercase tracking-wide text-foreground">{T.settings.storeInfo}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="storeName.ar" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.storeName} (AR)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="storeName.en" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.storeName} (EN)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </CardContent>
          </Card>

          {/* Social Links Section */}
          <Card className="border-border shadow-sm rounded-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-blue-500 to-purple-500" />
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-black uppercase tracking-wide text-foreground">{T.settings.socialSection}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="socialFacebook" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.socialFacebook}</FormLabel>
                    <FormControl><Input placeholder="https://facebook.com/..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="socialInstagram" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.socialInstagram}</FormLabel>
                    <FormControl><Input placeholder="https://instagram.com/..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="socialTwitter" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.socialTwitter}</FormLabel>
                    <FormControl><Input placeholder="https://twitter.com/..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="socialLinkedin" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.socialLinkedin}</FormLabel>
                    <FormControl><Input placeholder="https://linkedin.com/in/..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="socialGithub" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.socialGithub}</FormLabel>
                    <FormControl><Input placeholder="https://github.com/..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="socialBehance" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.socialBehance}</FormLabel>
                    <FormControl><Input placeholder="https://behance.net/..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </CardContent>
          </Card>

          {/* About Section */}
          <Card className="border-border shadow-sm rounded-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-black uppercase tracking-wide text-foreground">{T.settings.aboutSection}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="aboutTitle.ar" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.aboutTitleLabel} (AR)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="aboutTitle.en" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.aboutTitleLabel} (EN)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="aboutContent.ar" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.aboutContent} (AR)</FormLabel>
                    <FormControl><Textarea rows={3} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="aboutContent.en" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.aboutContent} (EN)</FormLabel>
                    <FormControl><Textarea rows={3} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="aboutMission.ar" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.aboutMission} (AR)</FormLabel>
                    <FormControl><Textarea rows={2} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="aboutMission.en" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.aboutMission} (EN)</FormLabel>
                    <FormControl><Textarea rows={2} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="aboutValues.ar" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.aboutValues} (AR)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="aboutValues.en" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.aboutValues} (EN)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </CardContent>
          </Card>

          {/* Contact Section */}
          <Card className="border-border shadow-sm rounded-2xl overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-black uppercase tracking-wide text-foreground">{T.settings.contactSection}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="contactEmail" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.contactEmail}</FormLabel>
                    <FormControl><Input type="email" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="contactPhone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.contactPhone}</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="contactWhatsapp" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.contactWhatsapp}</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="contactAddress.ar" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.contactAddress} (AR)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="contactAddress.en" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.contactAddress} (EN)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="contactHours.ar" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.contactHours} (AR)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="contactHours.en" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.contactHours} (EN)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </CardContent>
          </Card>

          <Separator />

          <Button
            type="submit"
            className="w-full h-14 rounded-2xl text-lg font-black bg-teal-600 hover:bg-teal-700 text-white shadow-xl shadow-teal-600/20 transition-all hover:scale-[1.01] active:scale-95 gap-3"
            disabled={updateSettings.isPending}
          >
            {updateSettings.isPending ? (
              <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {T.settings.savingBtn}</>
            ) : (
              <><SettingsIcon className="w-5 h-5" /> {T.settings.saveBtn}</>
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
