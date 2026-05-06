import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus, Trash2, Package, Shield, Pencil, LayoutDashboard,
  Settings, LogOut, BarChart3, ShoppingBag, ChevronRight,
  TrendingUp, Star, Sun, Moon, Languages, Users, User, Menu, X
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
  useGetAllUsers, useUpdateUserRole, useDeleteUser, useUpdateProfile,
  getGetProductsQueryKey, getGetProductStatsQueryKey, getGetCategoryCountsQueryKey,
  getGetSiteSettingsQueryKey, getGetAllUsersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

const schema = z.object({
  name_ar: z.string().min(2),
  name_en: z.string().min(2),
  description_ar: z.string().min(5),
  description_en: z.string().min(5),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().min(0).int(),
  category: z.enum(["Clothing", "Electronics", "Beauty", "Home"]),
  images: z.string().optional(),
  specifications: z.array(z.object({
    key_ar: z.string().min(1),
    key_en: z.string().min(1),
    value_ar: z.string().min(1),
    value_en: z.string().min(1),
  })).default([]),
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
  const { T, lang } = useLanguage();
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name_ar: "", name_en: "", description_ar: "", description_en: "",
      price: 0, stock: 0, category: "Clothing", images: "",
      specifications: [],
      ...defaultValues
    },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "specifications" });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField control={form.control} name="name_ar" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground font-medium">{T.admin.productName} ({lang === 'ar' ? 'بالعربية' : 'Arabic'})</FormLabel>
              <FormControl><Input className="bg-background border-border text-foreground focus:ring-teal-500/20" placeholder={lang === 'ar' ? "الاسم بالعربية" : "Name in Arabic"} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="name_en" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground font-medium">{T.admin.productName} ({lang === 'ar' ? 'بالإنجليزية' : 'English'})</FormLabel>
              <FormControl><Input className="bg-background border-border text-foreground focus:ring-teal-500/20" placeholder={lang === 'ar' ? "الاسم بالإنجليزية" : "Name in English"} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="description_ar" render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel className="text-muted-foreground font-medium">{T.admin.description} ({lang === 'ar' ? 'بالعربية' : 'Arabic'})</FormLabel>
              <FormControl><Textarea className="bg-background border-border text-foreground focus:ring-teal-500/20" rows={3} placeholder={lang === 'ar' ? "الوصف بالعربية" : "Description in Arabic"} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="description_en" render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel className="text-muted-foreground font-medium">{T.admin.description} ({lang === 'ar' ? 'بالإنجليزية' : 'English'})</FormLabel>
              <FormControl><Textarea className="bg-background border-border text-foreground focus:ring-teal-500/20" rows={3} placeholder={lang === 'ar' ? "الوصف بالإنجليزية" : "Description in English"} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="price" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground font-medium">{T.admin.price}</FormLabel>
              <FormControl><Input type="number" className="bg-background border-border text-foreground focus:ring-teal-500/20" min={0} step={0.01} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="stock" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground font-medium">{T.admin.stockQty}</FormLabel>
              <FormControl><Input type="number" className="bg-background border-border text-foreground focus:ring-teal-500/20" min={0} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground font-medium">{T.admin.category}</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger className="bg-background border-border text-foreground focus:ring-teal-500/20"><SelectValue /></SelectTrigger></FormControl>
                <SelectContent className="bg-card border-border">
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c} className="text-foreground hover:bg-accent">{T.categories[c]}</SelectItem>)}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="images" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground font-medium">{T.admin.images}</FormLabel>
              <FormControl><Input className="bg-background border-border text-foreground focus:ring-teal-500/20 placeholder:text-muted-foreground/50" placeholder={T.admin.imagesPlaceholder} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold text-muted-foreground">{T.admin.specifications}</label>
            <Button type="button" variant="outline" size="sm" onClick={() => append({ key_ar: "", key_en: "", value_ar: "", value_en: "" })} className="border-border text-muted-foreground hover:bg-accent h-7 gap-1">
              <Plus className="w-3 h-3" /> {T.admin.addSpec}
            </Button>
          </div>
          {fields.map((field, i) => (
            <div key={field.id} className="p-3 border border-border rounded-xl mb-3 space-y-2 bg-accent/30">
              <div className="flex gap-2">
                <FormField control={form.control} name={`specifications.${i}.key_ar`} render={({ field }) => (
                  <FormItem className="flex-1"><FormControl><Input className="bg-background border-border text-foreground placeholder:text-muted-foreground/50 h-8 text-xs" placeholder={lang === 'ar' ? "الخاصية (عربي)" : "Key (AR)"} {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name={`specifications.${i}.key_en`} render={({ field }) => (
                  <FormItem className="flex-1"><FormControl><Input className="bg-background border-border text-foreground placeholder:text-muted-foreground/50 h-8 text-xs" placeholder={lang === 'ar' ? "الخاصية (إنجليزي)" : "Key (EN)"} {...field} /></FormControl></FormItem>
                )} />
              </div>
              <div className="flex gap-2">
                <FormField control={form.control} name={`specifications.${i}.value_ar`} render={({ field }) => (
                  <FormItem className="flex-1"><FormControl><Input className="bg-background border-border text-foreground placeholder:text-muted-foreground/50 h-8 text-xs" placeholder={lang === 'ar' ? "القيمة (عربي)" : "Value (AR)"} {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name={`specifications.${i}.value_en`} render={({ field }) => (
                  <FormItem className="flex-1"><FormControl><Input className="bg-background border-border text-foreground placeholder:text-muted-foreground/50 h-8 text-xs" placeholder={lang === 'ar' ? "القيمة (إنجليزي)" : "Value (EN)"} {...field} /></FormControl></FormItem>
                )} />
                <Button type="button" variant="ghost" size="sm" onClick={() => remove(i)} className="text-red-400 hover:bg-red-400/10 h-8 w-8 p-0"><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-4 pt-4">
          {onCancel && <Button type="button" variant="outline" className="flex-1 border-border text-muted-foreground hover:bg-accent h-12 rounded-2xl font-bold" onClick={onCancel}>{T.admin.cancelBtn}</Button>}
          <Button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white h-12 rounded-2xl font-black shadow-lg shadow-teal-600/20" disabled={isPending}>
            {isPending ? T.admin.savingBtn : isEdit ? T.admin.updateProductBtn : <><Plus className="w-4 h-4 me-2" />{T.admin.addProductBtn}</>}
          </Button>
        </div>
      </form>
    </Form>
  );
}

type AdminSection = "dashboard" | "products" | "add-product" | "settings" | "users" | "profile";

export default function Admin() {
  const { user, isAdmin, isLoading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { T, lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const queryClient = useQueryClient();

  const [section, setSection] = useState<AdminSection>("dashboard");
  const [editProduct, setEditProduct] = useState<{ id: string; data: FormData } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const { data: productsData, isLoading: loadingProducts } = useGetProducts({}, { query: { queryKey: getGetProductsQueryKey() } });
  const { data: statsData } = useGetProductStats({ query: { queryKey: getGetProductStatsQueryKey() } });
  const { data: settingsData, isLoading: loadingSettings } = useGetSiteSettings({ query: { queryKey: getGetSiteSettingsQueryKey() } });

  const settingsForm = useForm({
    defaultValues: {
      storeName: settingsData?.settings?.storeName || { ar: "", en: "" },
      aboutTitle: settingsData?.settings?.aboutTitle || { ar: "", en: "" },
      aboutContent: settingsData?.settings?.aboutContent || { ar: "", en: "" },
      aboutMission: settingsData?.settings?.aboutMission || { ar: "", en: "" },
      aboutValues: settingsData?.settings?.aboutValues || { ar: "", en: "" },
      contactEmail: settingsData?.settings?.contactEmail ?? "",
      contactPhone: settingsData?.settings?.contactPhone ?? "",
      contactAddress: settingsData?.settings?.contactAddress || { ar: "", en: "" },
      contactHours: settingsData?.settings?.contactHours || { ar: "", en: "" },
      contactWhatsapp: settingsData?.settings?.contactWhatsapp ?? "",
      socialFacebook: (settingsData?.settings as any)?.socialFacebook ?? "",
      socialInstagram: (settingsData?.settings as any)?.socialInstagram ?? "",
      socialTwitter: (settingsData?.settings as any)?.socialTwitter ?? "",
      socialLinkedin: (settingsData?.settings as any)?.socialLinkedin ?? "",
      socialGithub: (settingsData?.settings as any)?.socialGithub ?? "",
      socialBehance: (settingsData?.settings as any)?.socialBehance ?? "",
    },
  });

  useEffect(() => {
    if (settingsData?.settings) {
      const s = settingsData.settings as any;
      settingsForm.reset({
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
        socialFacebook: (s as any).socialFacebook ?? "",
        socialInstagram: (s as any).socialInstagram ?? "",
        socialTwitter: (s as any).socialTwitter ?? "",
        socialLinkedin: (s as any).socialLinkedin ?? "",
        socialGithub: (s as any).socialGithub ?? "",
        socialBehance: (s as any).socialBehance ?? "",
      });
    }
  }, [settingsData, settingsForm]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetProductStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetCategoryCountsQueryKey() });
  };

  const createProduct = useCreateProduct({ mutation: { onSuccess: () => { toast({ title: T.admin.addedSuccess }); invalidate(); setSection("products"); }, onError: () => toast({ title: T.admin.errorAdd, variant: "destructive" }) } });
  const updateProduct = useUpdateProduct({ mutation: { onSuccess: () => { toast({ title: T.admin.updatedSuccess }); setEditProduct(null); invalidate(); }, onError: () => toast({ title: T.admin.errorUpdate, variant: "destructive" }) } });
  const deleteProduct = useDeleteProduct({ mutation: { onSuccess: () => { toast({ title: T.admin.deletedSuccess }); setDeleteId(null); invalidate(); }, onError: () => toast({ title: T.admin.errorDelete, variant: "destructive" }) } });
  const updateSettings = useUpdateSiteSettings({ mutation: { onSuccess: () => { toast({ title: T.settings.savedSuccess }); queryClient.invalidateQueries({ queryKey: getGetSiteSettingsQueryKey() }); }, onError: () => toast({ title: T.settings.saveError, variant: "destructive" }) } });

  // Users management
  const { data: usersData, isLoading: loadingUsers } = useGetAllUsers({ query: { enabled: section === "users", queryKey: getGetAllUsersQueryKey() } });
  const updateUserRole = useUpdateUserRole({ mutation: { onSuccess: () => { toast({ title: T.admin.updatedSuccess }); queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() }); }, onError: () => toast({ title: T.admin.profileError, variant: "destructive" }) } });
  const deleteUserMutation = useDeleteUser({ mutation: { onSuccess: () => { toast({ title: T.admin.deletedSuccess }); queryClient.invalidateQueries({ queryKey: getGetAllUsersQueryKey() }); }, onError: () => toast({ title: T.admin.profileError, variant: "destructive" }) } });

  // Profile management
  const [profileForm, setProfileForm] = useState({ name: user?.name || "", email: user?.email || "", password: "" });
  const updateProfileMutation = useUpdateProfile({ mutation: { onSuccess: (data: any) => { toast({ title: T.admin.profileUpdated }); setProfileForm(p => ({ ...p, password: "" })); }, onError: (err: any) => toast({ title: err?.response?.data?.error || T.admin.profileError, variant: "destructive" }) } });

  useEffect(() => {
    if (user) setProfileForm({ name: user.name, email: user.email, password: "" });
  }, [user]);

  if (authLoading) return <div className="min-h-screen bg-background flex items-center justify-center transition-colors duration-500"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" /></div>;
  if (!user) { setLocation("/login"); return null; }
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center transition-colors duration-500 p-8">
        <div className="text-center max-w-md p-10 bg-card border border-border rounded-[2.5rem] shadow-2xl">
          <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Shield className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-black text-foreground mb-3 tracking-tight">{T.admin.unauthorized}</h2>
          <p className="text-muted-foreground font-medium mb-8 leading-relaxed">{T.admin.unauthorizedDesc}</p>
          <Button onClick={() => setLocation("/")} className="w-full bg-teal-600 hover:bg-teal-700 text-white h-12 rounded-2xl font-bold shadow-lg shadow-teal-600/20 transition-all active:scale-95">
            {lang === "ar" ? "العودة للرئيسية" : "Go Home"}
          </Button>
        </div>
      </div>
    );
  }

  const handleCreate = (values: FormData) => {
    const images = values.images?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
    const specifications = {
      ar: Object.fromEntries(values.specifications.map((s) => [s.key_ar, s.value_ar])),
      en: Object.fromEntries(values.specifications.map((s) => [s.key_en, s.value_en])),
    };
    createProduct.mutate({
      data: {
        ...values,
        name: { ar: values.name_ar, en: values.name_en },
        description: { ar: values.description_ar, en: values.description_en },
        images,
        specifications
      } as any
    });
  };
  const handleUpdate = (values: FormData) => {
    if (!editProduct) return;
    const images = values.images?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
    const specifications = {
      ar: Object.fromEntries(values.specifications.map((s) => [s.key_ar, s.value_ar])),
      en: Object.fromEntries(values.specifications.map((s) => [s.key_en, s.value_en])),
    };
    updateProduct.mutate({
      id: editProduct.id,
      data: {
        ...values,
        name: { ar: values.name_ar, en: values.name_en },
        description: { ar: values.description_ar, en: values.description_en },
        images,
        specifications
      } as any
    });
  };
  const openEdit = (p: any) => {
    const specs = p.specifications as any;
    const arSpecs = specs?.ar || {};
    const enSpecs = specs?.en || {};
    const keys = Array.from(new Set([...Object.keys(arSpecs), ...Object.keys(enSpecs)]));

    // Handle both legacy string names and new bilingual object names safely
    const getName = (field: any) => (field && typeof field === 'object' && !Array.isArray(field)) ? field : { ar: field || "", en: field || "" };
    const nameObj = getName(p.name);
    const descObj = getName(p.description);

    setEditProduct({
      id: p._id,
      data: {
        name_ar: nameObj.ar || "",
        name_en: nameObj.en || "",
        description_ar: descObj.ar || "",
        description_en: descObj.en || "",
        price: p.price,
        stock: p.stock,
        category: p.category as FormData["category"],
        images: p.images?.join(", ") ?? "",
        specifications: keys.map(k => ({
          key_ar: k,
          key_en: k,
          value_ar: arSpecs[k] || "",
          value_en: enSpecs[k] || ""
        }))
      }
    });
  };

  const products = productsData?.products ?? [];

  const navItems: { id: AdminSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "dashboard", label: lang === "ar" ? "لوحة المعلومات" : "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "products", label: T.admin.manageProducts, icon: <Package className="w-4 h-4" />, badge: products.length },
    { id: "add-product", label: T.admin.addProduct, icon: <Plus className="w-4 h-4" /> },
    { id: "users", label: T.admin.users, icon: <Users className="w-4 h-4" /> },
    { id: "settings", label: T.nav.settings, icon: <Settings className="w-4 h-4" /> },
    { id: "profile", label: T.admin.profile, icon: <User className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex transition-colors duration-500" dir={lang === "ar" ? "rtl" : "ltr"}>
      {/* Sidebar Overlay (Mobile) */}
      {mobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden" 
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 h-screen w-64 shrink-0 bg-card border-e border-border flex flex-col transition-all duration-300 z-50
        ${mobileSidebarOpen ? "translate-x-0" : lang === "ar" ? "translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-600/20">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm tracking-tight">{lang === "ar" ? "لوحة الإدارة" : "Admin Portal"}</p>
              <p className="text-[10px] text-teal-500 font-bold uppercase tracking-widest">{lang === "ar" ? "نظام مؤمّن" : "Secure System"}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setSection(item.id); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition-all duration-300 ${section === item.id
                ? "bg-teal-600 text-white shadow-lg shadow-teal-600/20 font-bold"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
            >
              <span className={`transition-transform duration-300 ${section === item.id ? "scale-110" : ""}`}>{item.icon}</span>
              <span className="flex-1 text-start">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${section === item.id ? "bg-white/20 text-white" : "bg-teal-600/10 text-teal-600"}`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border space-y-2 bg-accent/5">
          <div className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-accent/30 border border-border/50">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-xs font-black text-white shadow-inner">
              {user.name[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-foreground truncate">{user.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">{user.role}</p>
            </div>
          </div>
          <button onClick={() => setLocation("/")} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-accent rounded-xl transition-all">
            <ShoppingBag className="w-4 h-4" />
            {lang === "ar" ? "العودة للمتجر" : "Back to Store"}
          </button>
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
            <LogOut className="w-4 h-4" />
            {T.nav.logout}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto bg-accent/5 transition-colors duration-500">
        <header className="h-16 bg-card/80 backdrop-blur-md border-b border-border flex items-center px-4 sm:px-8 justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden w-10 h-10 rounded-xl" onClick={() => setMobileSidebarOpen(true)}>
              <Menu className="w-6 h-6" />
            </Button>
            <div>
              <h1 className="text-foreground font-black text-sm sm:text-lg tracking-tight truncate max-w-[150px] sm:max-w-none">{navItems.find((n) => n.id === section)?.label}</h1>
              <p className="hidden xs:block text-[10px] sm:text-[11px] text-muted-foreground font-medium">{new Date().toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">{lang === "ar" ? "متصل" : "Online"}</span>
            </div>
            <div className="flex items-center gap-2 border-s border-border ps-4">
              <Button variant="ghost" size="icon" className="w-9 h-9 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent" onClick={toggleTheme}>
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground hover:bg-accent px-3 h-9 rounded-xl font-bold" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
                <Languages className="w-4 h-4" />
                <span className="text-xs uppercase">{lang === "ar" ? "EN" : "AR"}</span>
              </Button>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-[1600px] mx-auto">
          {section === "dashboard" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: lang === "ar" ? "إجمالي المنتجات" : "Total Products", value: statsData?.totalProducts ?? 0, icon: <Package className="w-6 h-6" />, color: "from-blue-600 to-blue-400", shadow: "shadow-blue-500/10" },
                  { label: lang === "ar" ? "متوسط السعر" : "Avg Price", value: `${(statsData?.avgPrice ?? 0).toFixed(0)} ${T.general.currency}`, icon: <TrendingUp className="w-6 h-6" />, color: "from-teal-600 to-teal-400", shadow: "shadow-teal-500/10" },
                  { label: lang === "ar" ? "إجمالي القيمة" : "Total Value", value: `${(statsData?.totalValue ?? 0).toFixed(0)}`, icon: <BarChart3 className="w-6 h-6" />, color: "from-purple-600 to-purple-400", shadow: "shadow-purple-500/10" },
                  { label: lang === "ar" ? "مخزون منخفض" : "Low Stock", value: statsData?.lowStockCount ?? 0, icon: <ShoppingBag className="w-6 h-6" />, color: "from-amber-600 to-amber-400", shadow: "shadow-amber-500/10" },
                ].map((stat) => (
                  <Card key={stat.label} className={`relative overflow-hidden bg-card border-border hover:border-teal-500/30 transition-all duration-500 group shadow-sm hover:shadow-xl`}>
                    <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-[0.03] dark:opacity-[0.07] blur-3xl -mr-12 -mt-12 group-hover:opacity-15 transition-opacity duration-700`} />
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-lg transform group-hover:scale-110 transition-transform duration-500`}>
                          {stat.icon}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                        <p className="text-3xl font-black text-foreground tabular-nums">{stat.value}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-card border-border shadow-xl overflow-hidden rounded-3xl">
                <CardHeader className="border-b border-border bg-accent/5 px-8 py-5">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-foreground text-base font-black flex items-center gap-3 uppercase tracking-tight">
                      <Star className="w-5 h-5 text-amber-500" />
                      {lang === "ar" ? "آخر المنتجات المضافة" : "Recently Added Products"}
                    </CardTitle>
                    <Button variant="outline" size="sm" onClick={() => setSection("products")} className="text-teal-600 hover:text-white hover:bg-teal-600 h-9 rounded-xl border-teal-600/20 font-bold px-4">
                      {lang === "ar" ? "عرض الكل" : "View All"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {loadingProducts ? <div className="p-8 space-y-4"><Skeleton className="h-20 w-full rounded-2xl" /><Skeleton className="h-20 w-full rounded-2xl" /></div> : (
                    <div className="divide-y divide-border">
                      {products.slice(0, 5).map((p) => (
                        <div key={p._id} className="flex items-center gap-5 p-6 hover:bg-accent/30 transition-all group cursor-default">
                          <div className="w-16 h-16 rounded-2xl bg-accent overflow-hidden shrink-0 border border-border group-hover:border-teal-500/30 transition-all shadow-md group-hover:shadow-teal-500/10">
                            {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" /> : <Package className="w-full h-full p-4 text-muted-foreground/40" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-base font-bold text-foreground truncate group-hover:text-teal-600 transition-colors">
                              {typeof p.name === 'object' ? (p.name as any)[lang] : p.name}
                            </p>
                            <div className="flex items-center gap-4 mt-1.5">
                              <span className="text-sm font-black text-teal-600">{p.price} {T.general.currency}</span>
                              <span className="text-[10px] px-2.5 py-1 rounded-full bg-accent text-muted-foreground border border-border uppercase font-black tracking-widest">{T.categories[p.category as keyof typeof T.categories]}</span>
                            </div>
                          </div>
                          <div className="text-end px-4">
                            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter mb-0.5">{T.admin.stockQty}</p>
                            <p className={`text-base font-black tabular-nums ${p.stock < 5 ? 'text-red-500' : 'text-foreground'}`}>{p.stock}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {section === "products" && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-black text-foreground mb-1 tracking-tight">{T.admin.manageProducts}</h2>
                  <p className="text-muted-foreground text-sm font-bold">{products.length} {T.admin.productsCount}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="relative group">
                    <ShoppingBag className="absolute start-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground group-focus-within:text-teal-600 transition-colors" />
                    <Input
                      placeholder={lang === "ar" ? "بحث عن منتج..." : "Search products..."}
                      className="ps-11 bg-card border-border text-foreground focus:ring-teal-500/20 w-72 h-11 rounded-2xl shadow-sm transition-all"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                    />
                  </div>
                  <Button onClick={() => setSection("add-product")} className="bg-teal-600 hover:bg-teal-700 text-white shadow-xl shadow-teal-600/30 h-11 px-8 font-black rounded-2xl transition-all hover:scale-[1.03] active:scale-95">
                    <Plus className="w-5 h-5 me-2" />
                    {T.admin.addProduct}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5">
                {loadingProducts ? [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 bg-card rounded-3xl" />) :
                  products
                    .filter((p) => {
                      const name = (typeof p.name === 'object' ? (p.name as any)[lang] : p.name)?.toLowerCase() || "";
                      return name.includes(userSearch.toLowerCase());
                    })
                    .length === 0 ? (
                    <div className="text-center py-24 bg-accent/5 rounded-[3rem] border-2 border-dashed border-border/60">
                      <Package className="w-20 h-20 mx-auto mb-5 text-muted-foreground/20" />
                      <p className="text-muted-foreground font-black text-lg uppercase tracking-tight">{T.admin.noProducts}</p>
                    </div>
                  ) : products
                    .filter((p) => {
                      const name = (typeof p.name === 'object' ? (p.name as any)[lang] : p.name)?.toLowerCase() || "";
                      return name.includes(userSearch.toLowerCase());
                    })
                    .map((product) => (
                      <div key={product._id} className="group relative bg-card border border-border rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 hover:border-teal-500/30 hover:shadow-2xl hover:shadow-teal-500/5 transition-all duration-500">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-accent shrink-0 border border-border group-hover:border-teal-500/40 shadow-md group-hover:shadow-xl transition-all duration-500">
                          {product.images?.[0] ? <img src={product.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" /> : <Package className="w-full h-full p-6 sm:p-7 text-muted-foreground/30" />}
                        </div>

                        <div className="flex-1 min-w-0 w-full">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-[10px] px-3 py-1 rounded-full bg-accent text-muted-foreground border border-border uppercase font-black tracking-widest">
                              {T.categories[product.category as keyof typeof T.categories]}
                            </span>
                            {product.stock < 5 && (
                              <span className="text-[10px] px-3 py-1 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 uppercase font-black tracking-widest flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                {lang === "ar" ? "مخزون منخفض" : "Low Stock"}
                              </span>
                            )}
                          </div>
                          <h3 className="font-black text-lg sm:text-xl text-foreground group-hover:text-teal-600 transition-colors truncate">
                            {typeof product.name === 'object' ? (product.name as any)[lang] : product.name}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1 font-medium opacity-70">
                            {typeof product.description === 'object' ? (product.description as any)[lang] : product.description}
                          </p>
                        </div>

                        <div className="flex items-center sm:items-center justify-between sm:justify-end w-full sm:w-auto gap-4 sm:gap-10 sm:px-6 py-2 sm:py-0 border-y sm:border-none border-border/50">
                          <div className="text-start sm:text-center">
                            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter mb-0.5 opacity-60">{T.admin.price}</p>
                            <p className="text-lg sm:text-xl font-black text-teal-600 tabular-nums">{product.price} <span className="text-[10px] opacity-70 font-bold">{T.general.currency}</span></p>
                          </div>
                          <div className="text-end sm:text-center">
                            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter mb-0.5 opacity-60">{T.admin.stockQty}</p>
                            <p className={`text-lg sm:text-xl font-black tabular-nums ${product.stock < 5 ? 'text-red-500' : 'text-foreground'}`}>{product.stock}</p>
                          </div>
                        </div>

                        <div className="flex flex-row sm:flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto justify-end">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(product)} className="w-11 h-11 rounded-2xl text-muted-foreground hover:text-teal-600 hover:bg-teal-600/10 transition-all duration-300">
                            <Pencil className="w-5 h-5" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(product._id)} className="w-11 h-11 rounded-2xl text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-all duration-300">
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </div>
                      </div>
                    ))
                }
              </div>
            </div>
          )}

          {/* Add Product */}
          {section === "add-product" && (
            <div className="max-w-2xl">
              <Card className="bg-card border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
                <CardHeader className="border-b border-border/50 pb-4">
                  <CardTitle className="text-foreground text-base font-black uppercase tracking-wide">{T.admin.productData}</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <ProductForm onSubmit={handleCreate} isPending={createProduct.isPending} />
                </CardContent>
              </Card>
            </div>
          )}

          {/* Settings Section */}
          {section === "settings" && (
            <div className="max-w-2xl space-y-6">
              {/* Store Info */}
              <Card className="bg-card border-border shadow-xl rounded-[2.5rem] overflow-hidden transition-all duration-500 hover:shadow-2xl">
                <CardHeader className="border-b border-border/50 pb-4">
                  <CardTitle className="text-foreground text-base font-black uppercase tracking-wide flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-teal-600/10 flex items-center justify-center">
                      <Settings className="w-4 h-4 text-teal-600" />
                    </div>
                    {T.settings.storeInfo}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.settings.storeName} (AR)</label>
                      <Input className="bg-background border-border text-foreground h-12 rounded-2xl font-bold" defaultValue={(settingsData?.settings?.storeName as any)?.ar ?? ""} onChange={(e) => {
                        const cur = (settingsForm.getValues().storeName as any) || {};
                        settingsForm.setValue("storeName", { ...cur, ar: e.target.value } as any);
                      }} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.settings.storeName} (EN)</label>
                      <Input className="bg-background border-border text-foreground h-12 rounded-2xl font-bold" defaultValue={(settingsData?.settings?.storeName as any)?.en ?? ""} onChange={(e) => {
                        const cur = (settingsForm.getValues().storeName as any) || {};
                        settingsForm.setValue("storeName", { ...cur, en: e.target.value } as any);
                      }} />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.settings.aboutTitleLabel} (AR)</label>
                      <Input className="bg-background border-border text-foreground h-12 rounded-2xl font-bold" defaultValue={(settingsData?.settings?.aboutTitle as any)?.ar ?? ""} onChange={(e) => {
                        const cur = (settingsForm.getValues().aboutTitle as any) || {};
                        settingsForm.setValue("aboutTitle", { ...cur, ar: e.target.value } as any);
                      }} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.settings.aboutTitleLabel} (EN)</label>
                      <Input className="bg-background border-border text-foreground h-12 rounded-2xl font-bold" defaultValue={(settingsData?.settings?.aboutTitle as any)?.en ?? ""} onChange={(e) => {
                        const cur = (settingsForm.getValues().aboutTitle as any) || {};
                        settingsForm.setValue("aboutTitle", { ...cur, en: e.target.value } as any);
                      }} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.settings.aboutContent} (AR)</label>
                    <Textarea className="bg-background border-border text-foreground rounded-2xl font-bold" rows={3} defaultValue={(settingsData?.settings?.aboutContent as any)?.ar ?? ""} onChange={(e) => {
                      const cur = (settingsForm.getValues().aboutContent as any) || {};
                      settingsForm.setValue("aboutContent", { ...cur, ar: e.target.value } as any);
                    }} />
                  </div>
                </CardContent>
              </Card>

              {/* Contact Info */}
              <Card className="bg-card border-border shadow-xl rounded-[2.5rem] overflow-hidden transition-all duration-500 hover:shadow-2xl">
                <CardHeader className="border-b border-border/50 pb-4">
                  <CardTitle className="text-foreground text-sm font-black flex items-center gap-2 uppercase tracking-wide">
                    <div className="w-8 h-8 rounded-lg bg-teal-600/10 flex items-center justify-center">
                      <Plus className="w-4 h-4 text-teal-600" />
                    </div>
                    {T.settings.contactSection}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.settings.contactEmail}</label>
                      <Input type="email" className="bg-background border-border text-foreground h-12 rounded-2xl font-bold" {...settingsForm.register("contactEmail")} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.settings.contactPhone}</label>
                      <Input className="bg-background border-border text-foreground h-12 rounded-2xl font-bold" {...settingsForm.register("contactPhone")} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Social Links */}
              <Card className="bg-card border-border shadow-xl rounded-[2.5rem] overflow-hidden transition-all duration-500 hover:shadow-2xl">
                <CardHeader className="border-b border-border/50 pb-4">
                  <CardTitle className="text-foreground text-sm font-black flex items-center gap-2 uppercase tracking-wide">
                    <div className="w-8 h-8 rounded-lg bg-teal-600/10 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4 text-teal-600" />
                    </div>
                    {T.settings.socialSection}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.settings.socialFacebook}</label>
                      <Input className="bg-background border-border text-foreground h-12 rounded-2xl font-bold" placeholder="https://facebook.com/..." {...settingsForm.register("socialFacebook")} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.settings.socialInstagram}</label>
                      <Input className="bg-background border-border text-foreground h-12 rounded-2xl font-bold" placeholder="https://instagram.com/..." {...settingsForm.register("socialInstagram")} />
                    </div>
                  </div>
                  
                  <Button onClick={() => {
                    const values = settingsForm.getValues();
                    updateSettings.mutate({ data: values as any });
                  }} className="bg-teal-600 hover:bg-teal-700 text-white w-full h-14 rounded-[1.5rem] font-black text-lg shadow-xl shadow-teal-600/20 transition-all hover:scale-[1.02] active:scale-95 mt-4" disabled={updateSettings.isPending}>
                    {updateSettings.isPending ? T.settings.savingBtn : T.settings.saveBtn}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Users Section */}
          {section === "users" && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-black text-foreground mb-1 tracking-tight">{T.admin.users}</h2>
                  <p className="text-muted-foreground text-sm font-bold">{T.admin.manageUsers}</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-4">
                  <div className="relative group">
                    <Users className="absolute start-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground group-focus-within:text-teal-600 transition-colors" />
                    <Input 
                      placeholder={lang === "ar" ? "بحث عن مستخدم..." : "Search users..."}
                      className="ps-11 bg-card border-border text-foreground focus:ring-teal-500/20 w-72 h-11 rounded-2xl shadow-sm transition-all"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                    />
                  </div>
                  
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-48 bg-card border-border text-foreground h-11 rounded-2xl shadow-sm font-bold text-xs uppercase tracking-wider">
                      <SelectValue placeholder={T.admin.userRole} />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="all" className="font-bold text-xs uppercase tracking-wider">{lang === "ar" ? "جميع الأدوار" : "All Roles"}</SelectItem>
                      <SelectItem value="admin" className="font-bold text-xs uppercase tracking-wider">{T.general.adminBadge}</SelectItem>
                      <SelectItem value="customer" className="font-bold text-xs uppercase tracking-wider">{T.categories.all}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Users Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { label: lang === "ar" ? "إجمالي المستخدمين" : "Total Users", value: usersData?.users.length ?? 0, icon: <Users className="w-5 h-5" />, color: "bg-blue-600/10 text-blue-600 border-blue-600/20" },
                  { label: lang === "ar" ? "المديرين" : "Admins", value: usersData?.users.filter((u: any) => u.role === "admin").length ?? 0, icon: <Shield className="w-5 h-5" />, color: "bg-teal-600/10 text-teal-600 border-teal-600/20" },
                  { label: lang === "ar" ? "العملاء" : "Customers", value: usersData?.users.filter((u: any) => u.role === "customer").length ?? 0, icon: <ShoppingBag className="w-5 h-5" />, color: "bg-purple-600/10 text-purple-600 border-purple-600/20" },
                ].map((stat) => (
                  <Card key={stat.label} className={`bg-card border-border shadow-md hover:shadow-xl transition-all duration-500 rounded-3xl overflow-hidden`}>
                    <CardContent className="p-6 flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-black">{stat.label}</p>
                        <p className="text-3xl font-black text-foreground tabular-nums">{stat.value}</p>
                      </div>
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${stat.color.split(' ')[0]} ${stat.color.split(' ')[1]}`}>
                        {stat.icon}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-card border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="bg-accent/10 text-muted-foreground text-[10px] uppercase font-black tracking-[0.2em] border-b border-border">
                        <th className="px-8 py-5 text-start">{T.admin.userName}</th>
                        <th className="px-8 py-5 text-start">{T.admin.userEmail}</th>
                        <th className="px-8 py-5 text-start">{T.admin.userRole}</th>
                        <th className="px-8 py-5 text-center">{T.admin.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {loadingUsers ? (
                        [1, 2, 3, 4].map((i) => (
                          <tr key={i}><td colSpan={4} className="px-8 py-7"><Skeleton className="h-8 w-full rounded-2xl" /></td></tr>
                        ))
                      ) : (
                        usersData?.users
                          .filter((u: any) => {
                            const matchSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase());
                            const matchRole = roleFilter === "all" || u.role === roleFilter;
                            return matchSearch && matchRole;
                          })
                          .map((u: any) => (
                            <tr key={u._id} className="hover:bg-accent/20 transition-all group cursor-default">
                              <td className="px-8 py-6">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-2xl bg-accent flex items-center justify-center text-xs font-black text-muted-foreground group-hover:bg-teal-600 group-hover:text-white transition-all duration-300 shadow-sm">
                                    {u.name[0]?.toUpperCase()}
                                  </div>
                                  <span className="font-bold text-foreground group-hover:text-teal-600 transition-colors">{u.name}</span>
                                </div>
                              </td>
                              <td className="px-8 py-6 text-muted-foreground font-semibold opacity-80">{u.email}</td>
                              <td className="px-8 py-6">
                                <Badge className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest ${u.role === "admin" ? "bg-teal-600/10 text-teal-600 border-teal-600/20" : "bg-accent text-muted-foreground border-border"}`}>
                                  {u.role === "admin" ? T.general.adminBadge : T.categories.all}
                                </Badge>
                              </td>
                              <td className="px-8 py-6">
                                <div className="flex items-center justify-center gap-3">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => updateUserRole.mutate({ id: u._id, data: { role: u.role === "admin" ? "customer" : "admin" } })}
                                    disabled={updateUserRole.isPending || u._id === user?._id}
                                    className="h-10 w-10 rounded-xl text-muted-foreground hover:text-teal-600 hover:bg-teal-600/10 transition-all"
                                    title={u.role === "admin" ? T.admin.makeCustomer : T.admin.makeAdmin}
                                  >
                                    <Shield className="w-5 h-5" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setDeleteId(u._id)}
                                    disabled={deleteUserMutation.isPending || u._id === user?._id}
                                    className="h-10 w-10 rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-all"
                                  >
                                    <Trash2 className="w-5 h-5" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* Profile Section */}
          {section === "profile" && (
            <div className="max-w-2xl space-y-8">
              <div>
                <h2 className="text-3xl font-black text-foreground mb-1 tracking-tight">{T.admin.profile}</h2>
                <p className="text-muted-foreground text-sm font-bold">{T.admin.updateProfile}</p>
              </div>

              <Card className="bg-card border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
                <CardContent className="p-10 space-y-8">
                  <div className="flex flex-col items-center gap-4 mb-4">
                    <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-3xl font-black text-white shadow-2xl border-4 border-background ring-2 ring-teal-500/20">
                      {user.name[0]?.toUpperCase()}
                    </div>
                    <div className="text-center">
                      <h3 className="font-black text-xl text-foreground">{user.name}</h3>
                      <p className="text-xs font-black text-teal-600 uppercase tracking-widest">{user.role}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.auth.name}</label>
                      <Input className="bg-background border-border text-foreground h-14 rounded-2xl font-bold" value={profileForm.name} onChange={(e) => setProfileForm(p => ({ ...p, name: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.auth.email}</label>
                      <Input className="bg-background border-border text-foreground h-14 rounded-2xl font-bold" value={profileForm.email} onChange={(e) => setProfileForm(p => ({ ...p, email: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ps-1">{T.admin.newPassword}</label>
                      <Input type="password" className="bg-background border-border text-foreground h-14 rounded-2xl font-bold" value={profileForm.password} placeholder="••••••••" onChange={(e) => setProfileForm(p => ({ ...p, password: e.target.value }))} />
                    </div>
                  </div>

                  <Button onClick={() => updateProfileMutation.mutate({ data: profileForm as any })} disabled={updateProfileMutation.isPending} className="w-full bg-teal-600 hover:bg-teal-700 text-white h-14 rounded-2xl font-black text-lg shadow-xl shadow-teal-600/20 transition-all hover:scale-[1.02] active:scale-95 mt-4">
                    {updateProfileMutation.isPending ? T.admin.savingBtn : T.admin.updateProfile}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Edit Product Dialog */}
      <Dialog open={!!editProduct} onOpenChange={(open) => !open && setEditProduct(null)}>
        <DialogContent className="max-w-2xl bg-card border-border rounded-[2.5rem] shadow-2xl p-0 overflow-hidden">
          <div className="p-8 border-b border-border/50">
            <DialogTitle className="text-2xl font-black text-foreground tracking-tight uppercase">{T.admin.editProduct}</DialogTitle>
          </div>
          <div className="p-8 overflow-y-auto max-h-[80vh]">
            {editProduct && (
              <ProductForm 
                isEdit 
                defaultValues={editProduct.data} 
                onSubmit={handleUpdate} 
                isPending={updateProduct.isPending} 
                onCancel={() => setEditProduct(null)} 
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent className="bg-card border-border rounded-[2.5rem] shadow-2xl p-8">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black text-foreground tracking-tight uppercase">
              {section === "users" ? T.admin.deleteUser : T.admin.deleteProduct}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground font-medium py-4">
              {section === "users" ? T.admin.confirmDeleteUser : T.admin.confirmDelete}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel className="bg-accent text-foreground border-border h-12 rounded-2xl font-bold px-8 hover:bg-accent/80">{T.admin.cancelBtn}</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (section === "users") deleteUserMutation.mutate({ id: deleteId! });
                else deleteProduct.mutate({ id: deleteId! });
              }}
              className="bg-red-500 hover:bg-red-600 text-white h-12 rounded-2xl font-bold px-8 shadow-lg shadow-red-500/20"
            >
              {T.admin.deleteBtn}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
