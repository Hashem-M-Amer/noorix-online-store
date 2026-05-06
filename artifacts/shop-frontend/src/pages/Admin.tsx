import { useState } from "react";
import { useLocation } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus, Trash2, Package, Shield, Pencil, LayoutDashboard,
  Settings, LogOut, BarChart3, ShoppingBag, ChevronRight,
  TrendingUp, Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  useCreateProduct, useUpdateProduct, useDeleteProduct, useGetProducts,
  useGetProductStats, useGetSiteSettings, useUpdateSiteSettings,
  getGetProductsQueryKey, getGetProductStatsQueryKey, getGetCategoryCountsQueryKey,
  getGetSiteSettingsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

const schema = z.object({
  name: z.string().min(2),
  description: z.string().min(5),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().min(0).int(),
  category: z.enum(["Clothing", "Electronics", "Beauty", "Home"]),
  images: z.string().optional(),
  specifications: z.array(z.object({ key: z.string().min(1), value: z.string().min(1) })).default([]),
});
type FormData = z.infer<typeof schema>;

const CATEGORIES = ["Clothing", "Electronics", "Beauty", "Home"] as const;

function ProductForm({ defaultValues, onSubmit, isPending, isEdit, onCancel }: {
  defaultValues?: Partial<FormData>;
  onSubmit: (v: FormData) => void;
  isPending: boolean;
  isEdit?: boolean;
  onCancel?: () => void;
}) {
  const { T } = useLanguage();
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", price: 0, stock: 0, category: "Clothing", images: "", specifications: [], ...defaultValues },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "specifications" });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel className="text-slate-300">{T.admin.productName}</FormLabel>
              <FormControl><Input className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500" placeholder={T.admin.namePlaceholder} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel className="text-slate-300">{T.admin.description}</FormLabel>
              <FormControl><Textarea className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500" rows={3} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="price" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-300">{T.admin.price}</FormLabel>
              <FormControl><Input type="number" className="bg-slate-800 border-slate-600 text-white" min={0} step={0.01} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="stock" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-300">{T.admin.stockQty}</FormLabel>
              <FormControl><Input type="number" className="bg-slate-800 border-slate-600 text-white" min={0} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-300">{T.admin.category}</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger className="bg-slate-800 border-slate-600 text-white"><SelectValue /></SelectTrigger></FormControl>
                <SelectContent className="bg-slate-800 border-slate-600">
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c} className="text-white hover:bg-slate-700">{T.categories[c]}</SelectItem>)}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="images" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-300">{T.admin.images}</FormLabel>
              <FormControl><Input className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500" placeholder={T.admin.imagesPlaceholder} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-slate-300">{T.admin.specifications}</label>
            <Button type="button" variant="outline" size="sm" onClick={() => append({ key: "", value: "" })} className="border-slate-600 text-slate-300 hover:bg-slate-700 h-7 gap-1">
              <Plus className="w-3 h-3" /> {T.admin.addSpec}
            </Button>
          </div>
          {fields.map((field, i) => (
            <div key={field.id} className="flex gap-2 mb-2">
              <FormField control={form.control} name={`specifications.${i}.key`} render={({ field }) => (
                <FormItem className="flex-1"><FormControl><Input className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 h-8" placeholder={T.admin.specKeyPlaceholder} {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name={`specifications.${i}.value`} render={({ field }) => (
                <FormItem className="flex-1"><FormControl><Input className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 h-8" placeholder={T.admin.specValPlaceholder} {...field} /></FormControl></FormItem>
              )} />
              <Button type="button" variant="ghost" size="sm" onClick={() => remove(i)} className="text-red-400 hover:bg-red-400/10 h-8 w-8 p-0"><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          ))}
        </div>
        <div className="flex gap-2 pt-2">
          {onCancel && <Button type="button" variant="outline" className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700" onClick={onCancel}>{T.admin.cancelBtn}</Button>}
          <Button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white" disabled={isPending}>
            {isPending ? T.admin.savingBtn : isEdit ? T.admin.updateProductBtn : <><Plus className="w-4 h-4 me-1" />{T.admin.addProductBtn}</>}
          </Button>
        </div>
      </form>
    </Form>
  );
}

type AdminSection = "dashboard" | "products" | "add-product" | "settings";

export default function Admin() {
  const { user, isAdmin, isLoading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { T, lang } = useLanguage();
  const { theme } = useTheme();
  const queryClient = useQueryClient();

  const [section, setSection] = useState<AdminSection>("dashboard");
  const [editProduct, setEditProduct] = useState<{ id: string; data: FormData } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: productsData, isLoading: loadingProducts } = useGetProducts({}, { query: { queryKey: getGetProductsQueryKey() } });
  const { data: statsData } = useGetProductStats({ query: { queryKey: getGetProductStatsQueryKey() } });
  const { data: settingsData, isLoading: loadingSettings } = useGetSiteSettings({ query: { queryKey: getGetSiteSettingsQueryKey() } });

  const settingsForm = useForm({
    defaultValues: {
      storeName: settingsData?.settings?.storeName ?? "",
      aboutTitle: settingsData?.settings?.aboutTitle ?? "",
      aboutContent: settingsData?.settings?.aboutContent ?? "",
      aboutMission: settingsData?.settings?.aboutMission ?? "",
      aboutValues: settingsData?.settings?.aboutValues ?? "",
      contactEmail: settingsData?.settings?.contactEmail ?? "",
      contactPhone: settingsData?.settings?.contactPhone ?? "",
      contactAddress: settingsData?.settings?.contactAddress ?? "",
      contactHours: settingsData?.settings?.contactHours ?? "",
      contactWhatsapp: settingsData?.settings?.contactWhatsapp ?? "",
    },
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetProductStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetCategoryCountsQueryKey() });
  };

  const createProduct = useCreateProduct({ mutation: { onSuccess: () => { toast({ title: T.admin.addedSuccess }); invalidate(); setSection("products"); }, onError: () => toast({ title: T.admin.errorAdd, variant: "destructive" }) } });
  const updateProduct = useUpdateProduct({ mutation: { onSuccess: () => { toast({ title: T.admin.updatedSuccess }); setEditProduct(null); invalidate(); }, onError: () => toast({ title: T.admin.errorUpdate, variant: "destructive" }) } });
  const deleteProduct = useDeleteProduct({ mutation: { onSuccess: () => { toast({ title: T.admin.deletedSuccess }); setDeleteId(null); invalidate(); }, onError: () => toast({ title: T.admin.errorDelete, variant: "destructive" }) } });
  const updateSettings = useUpdateSiteSettings({ mutation: { onSuccess: () => { toast({ title: T.settings.savedSuccess }); queryClient.invalidateQueries({ queryKey: getGetSiteSettingsQueryKey() }); }, onError: () => toast({ title: T.settings.saveError, variant: "destructive" }) } });

  if (authLoading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-400" /></div>;
  if (!user) { setLocation("/login"); return null; }
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto mb-4 text-slate-600" />
          <h2 className="text-xl font-semibold text-white mb-2">{T.admin.unauthorized}</h2>
          <p className="text-slate-400">{T.admin.unauthorizedDesc}</p>
        </div>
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
    setEditProduct({ id: p._id, data: { name: p.name, description: p.description, price: p.price, stock: p.stock, category: p.category as FormData["category"], images: p.images?.join(", ") ?? "", specifications: specs ? Object.entries(specs).map(([key, value]) => ({ key, value })) : [] } });
    setSection("products");
  };

  const products = productsData?.products ?? [];

  const navItems: { id: AdminSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "dashboard", label: lang === "ar" ? "لوحة المعلومات" : "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "products", label: T.admin.manageProducts, icon: <Package className="w-4 h-4" />, badge: products.length },
    { id: "add-product", label: T.admin.addProduct, icon: <Plus className="w-4 h-4" /> },
    { id: "settings", label: T.nav.settings, icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex" style={{ fontFamily: "'Outfit', sans-serif" }}>
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-slate-900 border-e border-slate-800 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">{lang === "ar" ? "لوحة الإدارة" : "Admin Portal"}</p>
              <p className="text-xs text-teal-400">{lang === "ar" ? "محمية ومؤمّنة" : "Secure & Protected"}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                section === item.id
                  ? "bg-teal-600/20 text-teal-400 font-medium"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="flex-1 text-start">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="text-xs bg-teal-600/20 text-teal-400 px-1.5 py-0.5 rounded-full">{item.badge}</span>
              )}
              {section === item.id && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
            </button>
          ))}
        </nav>

        {/* User + back */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="flex items-center gap-2 px-3 py-2">
            <div className="w-7 h-7 rounded-full bg-teal-600/20 flex items-center justify-center text-xs font-bold text-teal-400">
              {user.name[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          <button onClick={() => setLocation("/")} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <BarChart3 className="w-3.5 h-3.5" />
            {lang === "ar" ? "العودة للمتجر" : "Back to Store"}
          </button>
          <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
            <LogOut className="w-3.5 h-3.5" />
            {T.nav.logout}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center px-6 justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-white font-semibold text-sm">{navItems.find((n) => n.id === section)?.label}</h1>
            <p className="text-xs text-slate-500">{new Date().toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-slate-400">{lang === "ar" ? "متصل" : "Online"}</span>
          </div>
        </header>

        <div className="p-6">
          {/* Dashboard */}
          {section === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: lang === "ar" ? "إجمالي المنتجات" : "Total Products", value: statsData?.totalProducts ?? 0, icon: <Package className="w-5 h-5" />, color: "text-blue-400 bg-blue-400/10" },
                  { label: lang === "ar" ? "متوسط السعر" : "Avg Price", value: `${(statsData?.avgPrice ?? 0).toFixed(0)} ${T.general.currency}`, icon: <TrendingUp className="w-5 h-5" />, color: "text-teal-400 bg-teal-400/10" },
                  { label: lang === "ar" ? "إجمالي القيمة" : "Total Value", value: `${(statsData?.totalValue ?? 0).toFixed(0)}`, icon: <BarChart3 className="w-5 h-5" />, color: "text-purple-400 bg-purple-400/10" },
                  { label: lang === "ar" ? "مخزون منخفض" : "Low Stock", value: statsData?.lowStockCount ?? 0, icon: <ShoppingBag className="w-5 h-5" />, color: "text-amber-400 bg-amber-400/10" },
                ].map((stat) => (
                  <Card key={stat.label} className="bg-slate-900 border-slate-800">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${stat.color}`}>{stat.icon}</div>
                      </div>
                      <div className="text-2xl font-bold text-white">{stat.value}</div>
                      <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-slate-900 border-slate-800">
                <CardHeader><CardTitle className="text-white text-sm font-semibold">{lang === "ar" ? "آخر المنتجات المضافة" : "Recently Added Products"}</CardTitle></CardHeader>
                <CardContent>
                  {loadingProducts ? <Skeleton className="h-32 bg-slate-800" /> : (
                    <div className="space-y-2">
                      {products.slice(0, 5).map((p) => (
                        <div key={p._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-slate-800 overflow-hidden shrink-0">
                            {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover" /> : <Package className="w-full h-full p-1.5 text-slate-600" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white truncate">{p.name}</p>
                            <p className="text-xs text-slate-400">{T.categories[p.category as keyof typeof T.categories]}</p>
                          </div>
                          <span className="text-sm font-semibold text-teal-400">{p.price} {T.general.currency}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Products */}
          {section === "products" && (
            <div className="space-y-3">
              {loadingProducts ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-20 bg-slate-800 rounded-xl" />) :
                products.length === 0 ? (
                  <div className="text-center py-20">
                    <Package className="w-12 h-12 mx-auto mb-3 text-slate-600" />
                    <p className="text-slate-400">{T.admin.noProducts}</p>
                  </div>
                ) : products.map((product) => (
                  <div key={product._id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4 hover:border-slate-700 transition-colors">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-800 shrink-0">
                      {product.images?.[0] ? <img src={product.images[0]} alt="" className="w-full h-full object-cover" /> : <Package className="w-full h-full p-3 text-slate-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{product.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge className="text-xs bg-teal-600/15 text-teal-400 border-teal-600/20">{T.categories[product.category as keyof typeof T.categories]}</Badge>
                        <span className="text-xs text-slate-400">{lang === "ar" ? "المخزون:" : "Stock:"} {product.stock}</span>
                      </div>
                    </div>
                    <span className="text-teal-400 font-semibold shrink-0">{product.price} {T.general.currency}</span>
                    <div className="flex gap-2 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => openEdit(product)} className="border-slate-600 text-slate-300 hover:bg-slate-700 gap-1.5 h-8">
                        <Pencil className="w-3.5 h-3.5" /><span className="hidden sm:inline">{T.admin.editBtn}</span>
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setDeleteId(product._id)} className="border-red-800 text-red-400 hover:bg-red-400/10 gap-1.5 h-8">
                        <Trash2 className="w-3.5 h-3.5" /><span className="hidden sm:inline">{T.admin.deleteBtn}</span>
                      </Button>
                    </div>
                  </div>
                ))
              }
            </div>
          )}

          {/* Add Product */}
          {section === "add-product" && (
            <div className="max-w-2xl">
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader><CardTitle className="text-white text-base">{T.admin.productData}</CardTitle></CardHeader>
                <CardContent><ProductForm onSubmit={handleCreate} isPending={createProduct.isPending} /></CardContent>
              </Card>
            </div>
          )}

          {/* Settings */}
          {section === "settings" && (
            <div className="max-w-2xl space-y-4">
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader><CardTitle className="text-white text-base">{T.settings.storeInfo}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-300 block mb-1.5">{T.settings.storeName}</label>
                    <Input className="bg-slate-800 border-slate-600 text-white" defaultValue={settingsData?.settings?.storeName ?? ""} onChange={(e) => settingsForm.setValue("storeName", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-300 block mb-1.5">{T.settings.contactEmail}</label>
                    <Input type="email" className="bg-slate-800 border-slate-600 text-white" defaultValue={settingsData?.settings?.contactEmail ?? ""} onChange={(e) => settingsForm.setValue("contactEmail", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-300 block mb-1.5">{T.settings.contactPhone}</label>
                    <Input className="bg-slate-800 border-slate-600 text-white" defaultValue={settingsData?.settings?.contactPhone ?? ""} onChange={(e) => settingsForm.setValue("contactPhone", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-300 block mb-1.5">{T.settings.contactAddress}</label>
                    <Input className="bg-slate-800 border-slate-600 text-white" defaultValue={settingsData?.settings?.contactAddress ?? ""} onChange={(e) => settingsForm.setValue("contactAddress", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-300 block mb-1.5">{T.settings.aboutContent}</label>
                    <Textarea className="bg-slate-800 border-slate-600 text-white" rows={3} defaultValue={settingsData?.settings?.aboutContent ?? ""} onChange={(e) => settingsForm.setValue("aboutContent", e.target.value)} />
                  </div>
                  <Button onClick={() => updateSettings.mutate({ data: settingsForm.getValues() })} className="bg-teal-600 hover:bg-teal-700 text-white w-full" disabled={updateSettings.isPending}>
                    {updateSettings.isPending ? T.settings.savingBtn : T.settings.saveBtn}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={!!editProduct} onOpenChange={(open) => !open && setEditProduct(null)}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-white">{T.admin.editProduct}</DialogTitle></DialogHeader>
          {editProduct && <ProductForm defaultValues={editProduct.data} onSubmit={handleUpdate} isPending={updateProduct.isPending} isEdit onCancel={() => setEditProduct(null)} />}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent className="bg-slate-900 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">{T.admin.deleteProduct}</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">{T.admin.confirmDelete}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-600 text-slate-300 hover:bg-slate-700">{T.admin.cancelBtn}</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={() => deleteId && deleteProduct.mutate({ id: deleteId })} disabled={deleteProduct.isPending}>
              {deleteProduct.isPending ? T.admin.savingBtn : T.admin.deleteBtn}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
