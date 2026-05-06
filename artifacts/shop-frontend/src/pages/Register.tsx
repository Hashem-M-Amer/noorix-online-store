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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-teal-500/10 px-4 py-12 relative overflow-hidden transition-colors duration-500">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl -mr-40 -mt-40" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl -ml-48 -mb-48" />

      <div className="w-full max-w-md relative z-10">
        <div className="bg-card/80 backdrop-blur-xl border border-border shadow-2xl rounded-[2.5rem] p-10 group hover:border-primary/20 transition-all duration-500">
          <div className="text-center mb-10">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-teal-600 mx-auto flex items-center justify-center mb-6 shadow-xl shadow-primary/20 transform group-hover:rotate-6 transition-transform duration-500">
              <ShoppingBag className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-black text-foreground tracking-tight mb-2 uppercase">{T.auth.registerTitle}</h1>
            <p className="text-muted-foreground font-medium text-sm opacity-70">{T.auth.registerSubtitle}</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.auth.name}</FormLabel>
                  <FormControl>
                    <Input placeholder={T.auth.namePlaceholder} className="bg-background border-border h-12 rounded-2xl focus:ring-primary/20 transition-all" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.auth.email}</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder={T.auth.emailPlaceholder} className="bg-background border-border h-12 rounded-2xl focus:ring-primary/20 transition-all" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.auth.password}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder={T.auth.passwordPlaceholder} className="bg-background border-border h-12 rounded-2xl focus:ring-primary/20 transition-all" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="country" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{lang === "ar" ? "الدولة" : "Country"}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-background border-border h-12 rounded-2xl focus:ring-primary/20 transition-all">
                        <SelectValue placeholder={lang === "ar" ? "اختر دولتك" : "Select your country"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-60 rounded-2xl border-border bg-card">
                      {countries.map((c) => (
                        <SelectItem key={c.code} value={c.code} className="rounded-xl">
                          {lang === "ar" ? c.nameAr : c.nameEn}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full h-14 rounded-2xl text-lg font-black bg-teal-600 hover:bg-teal-700 text-white shadow-xl shadow-teal-600/20 transition-all hover:scale-[1.02] active:scale-95 gap-3 mt-4" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <><UserPlus className="w-5 h-5" /> {T.auth.registerBtn}</>
                )}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm font-medium text-muted-foreground">
            {T.auth.hasAccount}{" "}
            <Link href="/login" className="text-teal-600 font-black hover:underline underline-offset-4 decoration-2">{T.auth.loginLink}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
