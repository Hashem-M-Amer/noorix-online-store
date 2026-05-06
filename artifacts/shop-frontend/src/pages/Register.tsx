import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import { ShoppingBag, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { countries } from "@/data/countries";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  country: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function Register() {
  const { login } = useAuth();
  const { toast } = useToast();
  const { T, lang } = useLanguage();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", country: "" },
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: (data) => {
        login(data.token);
        toast({ title: lang === "ar" ? "تم إنشاء الحساب" : "Account created", description: `${lang === "ar" ? "مرحباً" : "Welcome"} ${data.user.name}` });
      },
      onError: () => {
        toast({ title: T.general.error, description: lang === "ar" ? "البريد الإلكتروني مستخدم بالفعل" : "Email already in use", variant: "destructive" });
      },
    },
  });

  const onSubmit = (values: FormData) => {
    registerMutation.mutate({ data: { name: values.name, email: values.email, password: values.password } });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/10 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-2xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-primary mx-auto flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
              <ShoppingBag className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">{T.auth.registerTitle}</h1>
            <p className="text-muted-foreground mt-1 text-sm">{T.auth.registerSubtitle}</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>{T.auth.name}</FormLabel>
                  <FormControl><Input placeholder={T.auth.namePlaceholder} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>{T.auth.email}</FormLabel>
                  <FormControl><Input type="email" placeholder={T.auth.emailPlaceholder} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel>{T.auth.password}</FormLabel>
                  <FormControl><Input type="password" placeholder={T.auth.passwordPlaceholder} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="country" render={({ field }) => (
                <FormItem>
                  <FormLabel>{lang === "ar" ? "الدولة" : "Country"}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={lang === "ar" ? "اختر دولتك" : "Select your country"} />
                      </SelectTrigger>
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
              <Button type="submit" className="w-full gap-2 h-11" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? T.auth.registerLoading : (
                  <><UserPlus className="w-4 h-4" /> {T.auth.registerBtn}</>
                )}
              </Button>
            </form>
          </Form>

          <div className="mt-4 text-center text-sm text-muted-foreground">
            {T.auth.hasAccount}{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">{T.auth.loginLink}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
