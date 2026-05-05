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

type SettingsForm = {
  storeName: string;
  aboutTitle: string;
  aboutContent: string;
  aboutMission: string;
  aboutValues: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactHours: string;
  contactWhatsapp: string;
};

export default function Settings() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { T } = useLanguage();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetSiteSettings({
    query: { queryKey: getGetSiteSettingsQueryKey() },
  });

  const form = useForm<SettingsForm>({
    defaultValues: {
      storeName: "",
      aboutTitle: "",
      aboutContent: "",
      aboutMission: "",
      aboutValues: "",
      contactEmail: "",
      contactPhone: "",
      contactAddress: "",
      contactHours: "",
      contactWhatsapp: "",
    },
  });

  useEffect(() => {
    if (data?.settings) {
      const s = data.settings;
      form.reset({
        storeName: s.storeName ?? "",
        aboutTitle: s.aboutTitle ?? "",
        aboutContent: s.aboutContent ?? "",
        aboutMission: s.aboutMission ?? "",
        aboutValues: s.aboutValues ?? "",
        contactEmail: s.contactEmail ?? "",
        contactPhone: s.contactPhone ?? "",
        contactAddress: s.contactAddress ?? "",
        contactHours: s.contactHours ?? "",
        contactWhatsapp: s.contactWhatsapp ?? "",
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
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <SettingsIcon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{T.settings.title}</h1>
          <p className="text-sm text-muted-foreground">{T.settings.subtitle}</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Store Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{T.settings.storeInfo}</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField control={form.control} name="storeName" render={({ field }) => (
                <FormItem>
                  <FormLabel>{T.settings.storeName}</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          {/* About Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{T.settings.aboutSection}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="aboutTitle" render={({ field }) => (
                <FormItem>
                  <FormLabel>{T.settings.aboutTitleLabel}</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="aboutContent" render={({ field }) => (
                <FormItem>
                  <FormLabel>{T.settings.aboutContent}</FormLabel>
                  <FormControl><Textarea rows={3} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="aboutMission" render={({ field }) => (
                <FormItem>
                  <FormLabel>{T.settings.aboutMission}</FormLabel>
                  <FormControl><Textarea rows={2} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="aboutValues" render={({ field }) => (
                <FormItem>
                  <FormLabel>{T.settings.aboutValues}</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          {/* Contact Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{T.settings.contactSection}</CardTitle>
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
                <FormField control={form.control} name="contactHours" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.settings.contactHours}</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="contactAddress" render={({ field }) => (
                <FormItem>
                  <FormLabel>{T.settings.contactAddress}</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Separator />

          <Button type="submit" className="w-full gap-2" disabled={updateSettings.isPending} size="lg">
            {updateSettings.isPending ? T.settings.savingBtn : T.settings.saveBtn}
          </Button>
        </form>
      </Form>
    </div>
  );
}
