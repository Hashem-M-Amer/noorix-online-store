import { useState } from "react";
import { useLocation } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, Package, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useCreateProduct, getGetProductsQueryKey, getGetProductStatsQueryKey, getGetCategoryCountsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";

const schema = z.object({
  name: z.string().min(2, "الاسم مطلوب"),
  description: z.string().min(10, "الوصف مطلوب (10 أحرف على الأقل)"),
  price: z.coerce.number().min(0, "السعر يجب أن يكون أكبر من صفر"),
  stock: z.coerce.number().min(0, "المخزون لا يمكن أن يكون سالباً").int(),
  category: z.enum(["Clothing", "Electronics", "Beauty", "Home"]),
  images: z.string().optional(),
  specifications: z.array(z.object({ key: z.string().min(1, "المفتاح مطلوب"), value: z.string().min(1, "القيمة مطلوبة") })).default([]),
});

type FormData = z.infer<typeof schema>;

const CATEGORIES = [
  { value: "Clothing", label: "ملابس" },
  { value: "Electronics", label: "إلكترونيات" },
  { value: "Beauty", label: "تجميل" },
  { value: "Home", label: "منزل" },
];

export default function Admin() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      stock: 0,
      category: "Clothing",
      images: "",
      specifications: [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "specifications" });

  const createProduct = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "تم إضافة المنتج بنجاح" });
        form.reset();
        queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetProductStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetCategoryCountsQueryKey() });
      },
      onError: () => {
        toast({ title: "خطأ في إضافة المنتج", variant: "destructive" });
      },
    },
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    setLocation("/login");
    return null;
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
        <h2 className="text-xl font-semibold mb-2">غير مصرح بالوصول</h2>
        <p className="text-muted-foreground">هذه الصفحة للمسؤولين فقط</p>
      </div>
    );
  }

  const onSubmit = (values: FormData) => {
    const images = values.images
      ? values.images.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const specifications = Object.fromEntries(values.specifications.map((s) => [s.key, s.value]));
    createProduct.mutate({
      data: {
        name: values.name,
        description: values.description,
        price: values.price,
        stock: values.stock,
        category: values.category,
        images,
        specifications,
      },
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Package className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">لوحة الإدارة</h1>
          <p className="text-sm text-muted-foreground">إضافة منتج جديد للمتجر</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">بيانات المنتج</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>اسم المنتج</FormLabel>
                      <FormControl>
                        <Input placeholder="مثال: سماعات لاسلكية Pro" data-testid="input-name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>الوصف</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="وصف تفصيلي للمنتج..."
                          rows={3}
                          data-testid="input-description"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>السعر (ر.س)</FormLabel>
                      <FormControl>
                        <Input type="number" min={0} step={0.01} data-testid="input-price" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="stock"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الكمية في المخزون</FormLabel>
                      <FormControl>
                        <Input type="number" min={0} data-testid="input-stock" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>القسم</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-category">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CATEGORIES.map((c) => (
                            <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="images"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>روابط الصور (مفصولة بفاصلة)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..., https://..." data-testid="input-images" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Specifications */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-foreground">المواصفات</label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ key: "", value: "" })}
                    data-testid="button-add-spec"
                    className="gap-1.5 h-8"
                  >
                    <Plus className="w-3.5 h-3.5" /> إضافة مواصفة
                  </Button>
                </div>
                <div className="space-y-2">
                  {fields.map((field, i) => (
                    <div key={field.id} className="flex gap-2 items-start">
                      <FormField
                        control={form.control}
                        name={`specifications.${i}.key`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input placeholder="مثال: المقاس" data-testid={`input-spec-key-${i}`} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`specifications.${i}.value`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input placeholder="مثال: L, XL" data-testid={`input-spec-value-${i}`} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => remove(i)}
                        className="text-destructive hover:text-destructive mt-0.5 h-9 w-9 p-0"
                        data-testid={`button-remove-spec-${i}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full gap-2"
                disabled={createProduct.isPending}
                data-testid="button-submit"
              >
                {createProduct.isPending ? "جاري الإضافة..." : (
                  <><Plus className="w-4 h-4" /> إضافة المنتج</>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
