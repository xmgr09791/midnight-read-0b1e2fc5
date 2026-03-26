import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, GripVertical, Loader2, Video, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";

interface Lesson {
  id: string;
  product_id: string;
  title: string;
  video_url: string | null;
  duration: string | null;
  sort_order: number;
  is_free: boolean;
}

interface LessonManagerProps {
  productId: string;
  productTitle: string;
  open: boolean;
  onClose: () => void;
}

const LessonManager = ({ productId, productTitle, open, onClose }: LessonManagerProps) => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialog, setEditDialog] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [form, setForm] = useState({ title: "", video_url: "", duration: "", is_free: false });
  const [saving, setSaving] = useState(false);

  const fetchLessons = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("lessons")
      .select("*")
      .eq("product_id", productId)
      .order("sort_order", { ascending: true });
    setLessons((data as Lesson[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    if (open) fetchLessons();
  }, [open, productId]);

  const openAdd = () => {
    setEditingLesson(null);
    setForm({ title: "", video_url: "", duration: "", is_free: false });
    setEditDialog(true);
  };

  const openEdit = (l: Lesson) => {
    setEditingLesson(l);
    setForm({
      title: l.title,
      video_url: l.video_url || "",
      duration: l.duration || "",
      is_free: l.is_free,
    });
    setEditDialog(true);
  };

  const handleSave = async () => {
    if (!form.title) { toast.error("Title required"); return; }
    setSaving(true);
    const payload = {
      product_id: productId,
      title: form.title,
      video_url: form.video_url || null,
      duration: form.duration || null,
      is_free: form.is_free,
      sort_order: editingLesson ? editingLesson.sort_order : lessons.length,
      updated_at: new Date().toISOString(),
    };

    if (editingLesson) {
      const { error } = await supabase.from("lessons").update(payload).eq("id", editingLesson.id);
      if (error) toast.error(error.message);
      else toast.success("Lesson updated!");
    } else {
      const { error } = await supabase.from("lessons").insert(payload);
      if (error) toast.error(error.message);
      else toast.success("Lesson added!");
    }
    setSaving(false);
    setEditDialog(false);
    fetchLessons();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this lesson?")) return;
    const { error } = await supabase.from("lessons").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Lesson deleted"); fetchLessons(); }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto mx-4">
        <DialogHeader>
          <DialogTitle className="font-display text-base">
            📚 Lessons — {productTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2">
          <Button onClick={openAdd} size="sm" className="mb-4 bg-primary text-primary-foreground">
            <Plus size={14} className="mr-1" /> Add Lesson
          </Button>

          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" size={24} /></div>
          ) : lessons.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground text-sm">No lessons yet. Add your first lesson!</p>
          ) : (
            <div className="space-y-2">
              {lessons.map((l, i) => (
                <div key={l.id} className="flex items-center gap-2 bg-secondary/50 border border-border rounded-lg p-3">
                  <GripVertical size={14} className="text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-muted-foreground">{i + 1}.</span>
                      <span className="text-sm font-medium text-foreground truncate">{l.title}</span>
                      {l.is_free && <span className="text-[9px] bg-accent/10 text-accent px-1.5 py-0.5 rounded-full">FREE</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {l.duration && <span className="text-[10px] text-muted-foreground">{l.duration}</span>}
                      {l.video_url && <Video size={10} className="text-primary" />}
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(l)}>
                    <Edit size={12} />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => handleDelete(l.id)}>
                    <Trash2 size={12} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add/Edit Lesson Dialog */}
        <Dialog open={editDialog} onOpenChange={setEditDialog}>
          <DialogContent className="max-w-md mx-4">
            <DialogHeader>
              <DialogTitle className="font-display text-sm">
                {editingLesson ? "Edit Lesson" : "Add Lesson"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-2">
              <div>
                <Label className="text-xs">Title *</Label>
                <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Lesson title" className="mt-1 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Video URL (YouTube / Bunny.net / Direct MP4)</Label>
                <Input value={form.video_url} onChange={e => setForm({ ...form, video_url: e.target.value })} placeholder="YouTube, Bunny.net Stream, ya direct .mp4 URL" className="mt-1 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Duration</Label>
                <Input value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="12:30" className="mt-1 text-sm" />
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.is_free} onCheckedChange={v => setForm({ ...form, is_free: v })} />
                <Label className="text-xs">Free Preview (unpurchased users bhi dekh sakte hai)</Label>
              </div>
              <Button onClick={handleSave} disabled={saving} className="w-full bg-primary text-primary-foreground text-sm">
                {saving && <Loader2 size={14} className="mr-1 animate-spin" />}
                {editingLesson ? "Update" : "Add Lesson"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};

export default LessonManager;
