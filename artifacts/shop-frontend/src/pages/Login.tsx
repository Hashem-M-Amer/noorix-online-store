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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/10 px-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-2xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-primary mx-auto flex items-center justify-center mb-4">
              <ShoppingBag className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">{T.auth.loginTitle}</h1>
            <p className="text-muted-foreground mt-1 text-sm">{T.auth.loginSubtitle}</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{T.auth.email}</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder={T.auth.emailPlaceholder}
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
                    <FormLabel>{T.auth.password}</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder={T.auth.passwordPlaceholder}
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
                className="w-full gap-2"
                disabled={loginMutation.isPending}
                data-testid="button-submit"
              >
                {loginMutation.isPending ? T.auth.loginLoading : (
                  <><LogIn className="w-4 h-4" /> {T.auth.loginBtn}</>
                )}
              </Button>
            </form>
          </Form>

          <div className="mt-4 text-center text-sm text-muted-foreground">
            {T.auth.noAccount}{" "}
            <Link href="/register" className="text-primary font-medium hover:underline">
              {T.auth.createAccount}
            </Link>
          </div>

          <div className="mt-5 p-3 bg-muted/50 rounded-xl text-xs text-muted-foreground">
            <p className="font-medium mb-1">{T.auth.testAccounts}</p>
            <p>Admin: admin@store.com / admin123</p>
            <p>Customer: customer@store.com / customer123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
