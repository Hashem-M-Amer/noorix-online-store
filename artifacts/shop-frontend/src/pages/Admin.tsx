import { useState } from "react";
import { useLocation } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, Package, Shield, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  useCreateProduct, useUpdateProduct, useDeleteProduct, useGetProducts,
  getGetProductsQueryKey, getGetProductStatsQueryKey, getGetCategoryCountsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";

const schema = z.object({
  name: z.string().min(2),
  description: z.string().min(5),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().min(0).int(),
  category: z.enum(["Clothing", "Electronics", "Beauty", "Home"]),
  images: z.string().optional(),
  specifications: z.array(
    z.object({ key: z.string().min(1), value: z.string().min(1) })
  ).default([]),
});

type FormData = z.infer<typeof schema>;

function ProductForm({
  defaultValues,
  onSubmit,
  isPending,
  isEdit,
  onCancel,
  T,
}: {
  defaultValues?: Partial<FormData>;
  onSubmit: (v: FormData) => void;
  isPending: boolean;
  isEdit?: boolean;
  onCancel?: () => void;
  T: ReturnType<typeof useLanguage>["T"];
}) {
  const CATEGORIES = [
    { value: "Clothing", label: T.categories.Clothing },
    { value: "Electronics", label: T.categories.Electronics },
    { value: "Beauty", label: T.categories.Beauty },
    { value: "Home", label: T.categories.Home },
  ];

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
      ...defaultValues,
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "specifications" });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>{T.admin.productName}</FormLabel>
              <FormControl><Input placeholder={T.admin.namePlaceholder} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>{T.admin.description}</FormLabel>
              <FormControl><Textarea placeholder={T.admin.descPlaceholder} rows={3} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="price" render={({ field }) => (
            <FormItem>
              <FormLabel>{T.admin.price}</FormLabel>
              <FormControl><Input type="number" min={0} step={0.01} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="stock" render={({ field }) => (
            <FormItem>
              <FormLabel>{T.admin.stockQty}</FormLabel>
              <FormControl><Input type="number" min={0} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem>
              <FormLabel>{T.admin.category}</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                </FormControl>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="images" render={({ field }) => (
            <FormItem>
              <FormLabel>{T.admin.images}</FormLabel>
              <FormControl><Input placeholder={T.admin.imagesPlaceholder} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        {/* Specifications */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-foreground">{T.admin.specifications}</label>
            <Button type="button" variant="outline" size="sm" onClick={() => append({ key: "", value: "" })} className="gap-1.5 h-8">
              <Plus className="w-3.5 h-3.5" /> {T.admin.addSpec}
            </Button>
          </div>
          <div className="space-y-2">
            {fields.map((field, i) => (
              <div key={field.id} className="flex gap-2 items-start">
                <FormField control={form.control} name={`specifications.${i}.key`} render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl><Input placeholder={T.admin.specKeyPlaceholder} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name={`specifications.${i}.value`} render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl><Input placeholder={T.admin.specValPlaceholder} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="button" variant="ghost" size="sm" onClick={() => remove(i)} className="text-destructive hover:text-destructive mt-0.5 h-9 w-9 p-0">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          {onCancel && (
            <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
              {T.admin.cancelBtn}
            </Button>
          )}
          <Button type="submit" className="flex-1 gap-2" disabled={isPending}>
            {isPending ? T.admin.savingBtn : isEdit ? (
              <>{T.admin.updateProductBtn}</>
            ) : (
              <><Plus className="w-4 h-4" /> {T.admin.addProductBtn}</>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default function Admin() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { T } = useLanguage();
  const queryClient = useQueryClient();

  const [editProduct, setEditProduct] = useState<{ id: string; data: FormData } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: productsData, isLoading: loadingProducts } = useGetProducts(
    {},
    { query: { queryKey: getGetProductsQueryKey() } }
  );

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetProductStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetCategoryCountsQueryKey() });
  };

  const createProduct = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: T.admin.addedSuccess });
        invalidate();
      },
      onError: () => toast({ title: T.admin.errorAdd, variant: "destructive" }),
    },
  });

  const updateProduct = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: T.admin.updatedSuccess });
        setEditProduct(null);
        invalidate();
      },
      onError: () => toast({ title: T.admin.errorUpdate, variant: "destructive" }),
    },
  });

  const deleteProduct = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: T.admin.deletedSuccess });
        setDeleteId(null);
        invalidate();
      },
      onError: () => toast({ title: T.admin.errorDelete, variant: "destructive" }),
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
        <h2 className="text-xl font-semibold mb-2">{T.admin.unauthorized}</h2>
        <p className="text-muted-foreground">{T.admin.unauthorizedDesc}</p>
      </div>
    );
  }

  const handleCreate = (values: FormData) => {
    const images = values.images?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
    const specifications = Object.fromEntries(values.specifications.map((s) => [s.key, s.value]));
    createProduct.mutate({ data: { ...values, images, specifications } });
  };

  const handleUpdate = (values: FormData) => {
    if (!editProduct) return;
    const images = values.images?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
    const specifications = Object.fromEntries(values.specifications.map((s) => [s.key, s.value]));
    updateProduct.mutate({ id: editProduct.id, data: { ...values, images, specifications } });
  };

  const openEdit = (p: NonNullable<typeof productsData>["products"][number]) => {
    const specs = p.specifications as Record<string, string> | undefined;
    setEditProduct({
      id: p._id,
      data: {
        name: p.name,
        description: p.description,
        price: p.price,
        stock: p.stock,
        category: p.category as FormData["category"],
        images: p.images?.join(", ") ?? "",
        specifications: specs ? Object.entries(specs).map(([key, value]) => ({ key, value })) : [],
      },
    });
  };

  const CATEGORY_COLORS: Record<string, string> = {
    Clothing: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950 dark:text-blue-300",
    Electronics: "bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-950 dark:text-purple-300",
    Beauty: "bg-pink-50 text-pink-600 border-pink-100 dark:bg-pink-950 dark:text-pink-300",
    Home: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950 dark:text-amber-300",
  };

  const products = productsData?.products ?? [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Package className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{T.admin.title}</h1>
          <p className="text-sm text-muted-foreground">{T.admin.subtitle}</p>
        </div>
      </div>

      <Tabs defaultValue="add">
        <TabsList className="mb-6 w-full sm:w-auto">
          <TabsTrigger value="add" className="flex-1 sm:flex-none">{T.admin.addProduct}</TabsTrigger>
          <TabsTrigger value="manage" className="flex-1 sm:flex-none">
            {T.admin.manageProducts}
            {products.length > 0 && (
              <span className="ms-2 text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                {products.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Add Product Tab */}
        <TabsContent value="add">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{T.admin.productData}</CardTitle>
            </CardHeader>
            <CardContent>
              <ProductForm
                onSubmit={handleCreate}
                isPending={createProduct.isPending}
                T={T}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Manage Products Tab */}
        <TabsContent value="manage">
          {loadingProducts ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <Package className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
              <p className="text-muted-foreground">{T.admin.noProducts}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <Card key={product._id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      {/* Image */}
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-6 h-6 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-semibold text-foreground truncate">{product.name}</h3>
                          <Badge variant="outline" className={`text-xs ${CATEGORY_COLORS[product.category]}`}>
                            {T.categories[product.category as keyof typeof T.categories] ?? product.category}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="font-semibold text-primary">{product.price} {T.general.currency}</span>
                          <span>{T.admin.stockQty}: {product.stock}</span>
                        </div>
                      </div>
                      {/* Actions */}
                      <div className="flex gap-2 shrink-0">
                        <Button variant="outline" size="sm" onClick={() => openEdit(product)} className="gap-1.5">
                          <Pencil className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{T.admin.editBtn}</span>
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setDeleteId(product._id)} className="gap-1.5 text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/10">
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{T.admin.deleteBtn}</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={!!editProduct} onOpenChange={(open) => !open && setEditProduct(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{T.admin.editProduct}</DialogTitle>
          </DialogHeader>
          {editProduct && (
            <ProductForm
              defaultValues={editProduct.data}
              onSubmit={handleUpdate}
              isPending={updateProduct.isPending}
              isEdit
              onCancel={() => setEditProduct(null)}
              T={T}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{T.admin.deleteProduct}</AlertDialogTitle>
            <AlertDialogDescription>{T.admin.confirmDelete}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{T.admin.cancelBtn}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && deleteProduct.mutate({ id: deleteId })}
              disabled={deleteProduct.isPending}
            >
              {deleteProduct.isPending ? T.admin.savingBtn : T.admin.deleteBtn}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
