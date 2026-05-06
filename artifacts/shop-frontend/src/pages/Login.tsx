import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import { ShoppingBag, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { T } = useLanguage();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token);
        toast({ title: T.auth.loginBtn, description: `مرحباً ${data.user.name}` });
        setLocation("/");
      },
      onError: () => {
        toast({
          title: T.general.error,
          description: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
          variant: "destructive",
        });
      },
    },
  });

  const onSubmit = (values: FormData) => {
    loginMutation.mutate({ data: values });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-teal-500/10 px-4 relative overflow-hidden transition-colors duration-500">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -ml-32 -mt-32" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl -mr-48 -mb-48" />

      <div className="w-full max-w-md relative z-10">
        <div className="bg-card/80 backdrop-blur-xl border border-border shadow-2xl rounded-[2.5rem] p-10 group hover:border-primary/20 transition-all duration-500">
          <div className="text-center mb-10">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-teal-600 mx-auto flex items-center justify-center mb-6 shadow-xl shadow-primary/20 transform group-hover:rotate-6 transition-transform duration-500">
              <ShoppingBag className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-black text-foreground tracking-tight mb-2 uppercase">{T.auth.loginTitle}</h1>
            <p className="text-muted-foreground font-medium text-sm opacity-70">{T.auth.loginSubtitle}</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.auth.email}</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder={T.auth.emailPlaceholder}
                        className="bg-background border-border h-12 rounded-2xl focus:ring-primary/20 transition-all"
                        data-testid="input-email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.auth.password}</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder={T.auth.passwordPlaceholder}
                        className="bg-background border-border h-12 rounded-2xl focus:ring-primary/20 transition-all"
                        data-testid="input-password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full h-14 rounded-2xl text-lg font-black bg-teal-600 hover:bg-teal-700 text-white shadow-xl shadow-teal-600/20 transition-all hover:scale-[1.02] active:scale-95 gap-3 mt-4"
                disabled={loginMutation.isPending}
                data-testid="button-submit"
              >
                {loginMutation.isPending ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <><LogIn className="w-5 h-5" /> {T.auth.loginBtn}</>
                )}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm font-medium text-muted-foreground">
            {T.auth.noAccount}{" "}
            <Link href="/register" className="text-teal-600 font-black hover:underline underline-offset-4 decoration-2">
              {T.auth.createAccount}
            </Link>
          </div>


        </div>
      </div>
    </div>
  );
}
