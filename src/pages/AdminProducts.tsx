import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Package, Plus, Edit, Trash2, Search, Loader2, BookOpen } from "lucide-react";
import ImageUpload from "@/components/ImageUpload";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import LessonManager from "@/components/LessonManager";

interface Product {
  id: string;
  title: string;
  description: string | null;
  short_description: string | null;
  price: number;
  sale_price: number | null;
  image_url: string | null;
  category: string;
  status: string;
  featured: boolean;
  download_url: string | null;
  video_url: string | null;
  created_at: string;
}

const emptyForm = {
  title: "", description: "", short_description: "", price: "", sale_price: "",
  image_url: "", category: "course", status: "active", featured: false, download_url: "", video_url: "",
};

const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [lessonProductId, setLessonProductId] = useState<string | null>(null);
  const [lessonProductTitle, setLessonProductTitle] = useState("");
  const { toast } = useToast();

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setProducts(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, []);

  const openAdd = () => { setEditingId(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      title: p.title, description: p.description || "", short_description: p.short_description || "",
      price: String(p.price), sale_price: p.sale_price ? String(p.sale_price) : "",
      image_url: p.image_url || "", category: p.category, status: p.status,
      featured: p.featured, download_url: p.download_url || "", video_url: p.video_url || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.price) { toast({ title: "Title aur Price required hai", variant: "destructive" }); return; }
    setSaving(true);
    const payload = {
      title: form.title, description: form.description || null, short_description: form.short_description || null,
      price: parseFloat(form.price), sale_price: form.sale_price ? parseFloat(form.sale_price) : null,
      image_url: form.image_url || null, category: form.category, status: form.status,
      featured: form.featured, download_url: form.download_url || null, video_url: form.video_url || null, updated_at: new Date().toISOString(),
    };

    if (editingId) {
      const { error } = await supabase.from("products").update(payload).eq("id", editingId);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else toast({ title: "Product updated!" });
    } else {
      const { error } = await supabase.from("products").insert(payload);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else toast({ title: "Product added!" });
    }
    setSaving(false); setDialogOpen(false); fetchProducts();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Product deleted" }); fetchProducts(); }
  };

  const filtered = products.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 md:mb-8">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Products</h1>
              <p className="text-muted-foreground mt-1 text-sm">Manage all your digital products</p>
            </div>
            <Button onClick={openAdd} className="bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold btn-press w-full sm:w-auto">
              <Plus size={16} className="mr-2" /> Add Product
            </Button>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={100}>
          <div className="relative w-full sm:w-72 mb-6">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search products..." className="pl-9 bg-secondary border-border input-glow" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </AnimatedSection>

        <AnimatedSection delay={200}>
          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={32} /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">No products found</div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block bg-card border border-border rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 text-xs text-muted-foreground font-medium">Product</th>
                      <th className="text-left p-4 text-xs text-muted-foreground font-medium">Category</th>
                      <th className="text-left p-4 text-xs text-muted-foreground font-medium">Price</th>
                      <th className="text-left p-4 text-xs text-muted-foreground font-medium">Sale Price</th>
                      <th className="text-left p-4 text-xs text-muted-foreground font-medium">Status</th>
                      <th className="text-right p-4 text-xs text-muted-foreground font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            {p.image_url ? (
                              <img src={p.image_url} alt={p.title} className="w-10 h-10 rounded-lg object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Package size={18} className="text-primary" />
                              </div>
                            )}
                            <div>
                              <span className="text-sm font-medium text-foreground">{p.title}</span>
                              {p.featured && <span className="ml-2 text-[10px] bg-accent/10 text-accent px-1.5 py-0.5 rounded-full">Featured</span>}
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground capitalize">{p.category}</td>
                        <td className="p-4 text-sm font-display font-semibold text-foreground">₹{Number(p.price).toLocaleString()}</td>
                        <td className="p-4 text-sm font-display text-accent">{p.sale_price ? `₹${Number(p.sale_price).toLocaleString()}` : "—"}</td>
                        <td className="p-4">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${p.status === "active" ? "bg-accent/10 text-accent" : "bg-secondary text-muted-foreground"}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary" title="Manage Lessons" onClick={() => { setLessonProductId(p.id); setLessonProductTitle(p.title); }}><BookOpen size={14} /></Button>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground" onClick={() => openEdit(p)}><Edit size={14} /></Button>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden space-y-3">
                {filtered.map(p => (
                  <div key={p.id} className="bg-card border border-border rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.title} className="w-12 h-12 rounded-lg object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Package size={20} className="text-primary" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{p.title}</p>
                        <p className="text-xs text-muted-foreground capitalize">{p.category}</p>
                      </div>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${p.status === "active" ? "bg-accent/10 text-accent" : "bg-secondary text-muted-foreground"}`}>
                        {p.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-display font-semibold text-foreground">₹{Number(p.price).toLocaleString()}</span>
                        {p.sale_price && <span className="text-xs text-accent">Sale: ₹{Number(p.sale_price).toLocaleString()}</span>}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary" title="Lessons" onClick={() => { setLessonProductId(p.id); setLessonProductTitle(p.title); }}><BookOpen size={14} /></Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground" onClick={() => openEdit(p)}><Edit size={14} /></Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </AnimatedSection>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto mx-4">
            <DialogHeader>
              <DialogTitle className="font-display">{editingId ? "Edit Product" : "Add Product"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
              <div><Label>Short Description</Label><Input value={form.short_description} onChange={e => setForm({ ...form, short_description: e.target.value })} /></div>
              <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Price (₹) *</Label><Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></div>
                <div><Label>Sale Price (₹)</Label><Input type="number" value={form.sale_price} onChange={e => setForm({ ...form, sale_price: e.target.value })} /></div>
              </div>
              <div>
                <Label>Product Image</Label>
                <div className="flex items-start gap-4 mt-1">
                  <ImageUpload
                    bucket="product-images"
                    folder="products"
                    currentUrl={form.image_url || undefined}
                    onUpload={(url) => setForm({ ...form, image_url: url })}
                    onRemove={() => setForm({ ...form, image_url: "" })}
                    size="md"
                  />
                  <div className="flex-1">
                    <Input
                      value={form.image_url}
                      onChange={e => setForm({ ...form, image_url: e.target.value })}
                      placeholder="Ya URL paste karo..."
                      className="text-xs"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">Upload ya URL — dono chalega</p>
                  </div>
                </div>
              </div>
              <div><Label>Download URL</Label><Input value={form.download_url} onChange={e => setForm({ ...form, download_url: e.target.value })} placeholder="https://..." /></div>
              <div><Label>Video URL (YouTube / MP4)</Label><Input value={form.video_url} onChange={e => setForm({ ...form, video_url: e.target.value })} placeholder="https://youtube.com/watch?v=... or direct .mp4" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="course">Course</SelectItem>
                      <SelectItem value="ebook">E-Book</SelectItem>
                      <SelectItem value="template">Template</SelectItem>
                      <SelectItem value="tool">Tool</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} className="rounded" />
                <Label>Featured Product</Label>
              </div>
              <Button onClick={handleSave} disabled={saving} className="w-full bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold btn-press">
                {saving ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
                {editingId ? "Update Product" : "Add Product"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Lesson Manager */}
        <LessonManager
          productId={lessonProductId || ""}
          productTitle={lessonProductTitle}
          open={!!lessonProductId}
          onClose={() => setLessonProductId(null)}
        />
      </main>
    </div>
  );
};

export default AdminProducts;
