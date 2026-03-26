import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Save, Loader2, Eye, Layout, CreditCard, CheckCircle, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const defaultTemplate = {
  badge_text: "",
  headline_suffix: "",
  show_partner_section: true,
  show_discount_badge: true,
  features: ["Lifetime Access", "Certificate", "Community Access", "Money-back Guarantee"],
  cta_text: "Buy Now",
  footer_text: "Secure Payment · Instant Access · Money-back Guarantee",
  upi_id: "skilzoo@upi",
  bank_name: "State Bank of India",
  account_number: "1234567890",
  ifsc_code: "SBIN0001234",
  show_manual_payment: true,
  show_gateway_payment: true,
};

type TemplateConfig = typeof defaultTemplate;

const AdminLandingTemplate = () => {
  const [config, setConfig] = useState<TemplateConfig>(defaultTemplate);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "landing_template")
        .maybeSingle();
      if (data?.value) {
        try {
          const parsed = typeof data.value === "string" ? JSON.parse(data.value) : data.value;
          setConfig({ ...defaultTemplate, ...parsed });
        } catch { /* use default */ }
      }
      setLoading(false);
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key: "landing_template", value: config, updated_at: new Date().toISOString() }, { onConflict: "key" });
    setSaving(false);
    if (error) toast.error("Save failed: " + error.message);
    else toast.success("Template settings saved! ✅");
  };

  const updateField = (field: keyof TemplateConfig, value: any) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const updateFeature = (index: number, value: string) => {
    const updated = [...config.features];
    updated[index] = value;
    updateField("features", updated);
  };

  const addFeature = () => {
    if (config.features.length < 8) {
      updateField("features", [...config.features, ""]);
    }
  };

  const removeFeature = (index: number) => {
    updateField("features", config.features.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={32} />
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 md:mb-8">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Landing Page Template</h1>
              <p className="text-muted-foreground mt-1 text-sm">Customize the affiliate landing page layout & content</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setConfig(defaultTemplate)} className="text-xs">
                <RotateCcw size={14} className="mr-1" /> Reset
              </Button>
              <Button onClick={handleSave} disabled={saving} className="bg-accent text-accent-foreground hover:opacity-90 font-semibold text-sm">
                {saving ? <Loader2 size={14} className="animate-spin mr-1" /> : <Save size={14} className="mr-1" />}
                Save Changes
              </Button>
            </div>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl">
          {/* Layout Settings */}
          <AnimatedSection delay={100}>
            <div className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2 text-sm md:text-base">
                <Layout size={16} className="text-primary" /> Layout & Content
              </h2>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm">Badge Text (optional)</Label>
                  <Input
                    value={config.badge_text}
                    onChange={(e) => updateField("badge_text", e.target.value)}
                    placeholder="e.g. 🔥 Limited Offer"
                    className="mt-1 bg-secondary border-border"
                  />
                </div>
                <div>
                  <Label className="text-sm">Headline Suffix (after product title)</Label>
                  <Input
                    value={config.headline_suffix}
                    onChange={(e) => updateField("headline_suffix", e.target.value)}
                    placeholder="e.g. — Learn & Earn Today!"
                    className="mt-1 bg-secondary border-border"
                  />
                </div>
                <div>
                  <Label className="text-sm">CTA Button Text</Label>
                  <Input
                    value={config.cta_text}
                    onChange={(e) => updateField("cta_text", e.target.value)}
                    placeholder="Buy Now"
                    className="mt-1 bg-secondary border-border"
                  />
                </div>
                <div>
                  <Label className="text-sm">Footer Security Text</Label>
                  <Input
                    value={config.footer_text}
                    onChange={(e) => updateField("footer_text", e.target.value)}
                    className="mt-1 bg-secondary border-border"
                  />
                </div>
                <div className="flex items-center justify-between py-2">
                  <Label className="text-sm">Show Partner Section</Label>
                  <Switch checked={config.show_partner_section} onCheckedChange={(v) => updateField("show_partner_section", v)} />
                </div>
                <div className="flex items-center justify-between py-2">
                  <Label className="text-sm">Show Discount Badge</Label>
                  <Switch checked={config.show_discount_badge} onCheckedChange={(v) => updateField("show_discount_badge", v)} />
                </div>
              </div>
            </div>
          </AnimatedSection>

          {/* Features */}
          <AnimatedSection delay={200}>
            <div className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2 text-sm md:text-base">
                <CheckCircle size={16} className="text-primary" /> Feature Bullets
              </h2>
              <div className="space-y-3">
                {config.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle size={14} className="text-primary flex-shrink-0" />
                    <Input
                      value={f}
                      onChange={(e) => updateFeature(i, e.target.value)}
                      className="bg-secondary border-border text-sm"
                      placeholder={`Feature ${i + 1}`}
                    />
                    <Button variant="ghost" size="sm" className="text-destructive h-8 w-8 p-0" onClick={() => removeFeature(i)}>×</Button>
                  </div>
                ))}
                {config.features.length < 8 && (
                  <Button variant="outline" size="sm" className="text-xs w-full" onClick={addFeature}>+ Add Feature</Button>
                )}
              </div>
            </div>
          </AnimatedSection>

          {/* Payment Settings */}
          <AnimatedSection delay={300}>
            <div className="bg-card border border-border rounded-xl p-5 md:p-6 lg:col-span-2">
              <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2 text-sm md:text-base">
                <CreditCard size={16} className="text-primary" /> Payment Settings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center justify-between py-2 sm:col-span-2">
                  <Label className="text-sm">Enable Payment Gateway</Label>
                  <Switch checked={config.show_gateway_payment} onCheckedChange={(v) => updateField("show_gateway_payment", v)} />
                </div>
                <div className="flex items-center justify-between py-2 sm:col-span-2">
                  <Label className="text-sm">Enable Manual Payment</Label>
                  <Switch checked={config.show_manual_payment} onCheckedChange={(v) => updateField("show_manual_payment", v)} />
                </div>
                <div>
                  <Label className="text-sm">UPI ID</Label>
                  <Input
                    value={config.upi_id}
                    onChange={(e) => updateField("upi_id", e.target.value)}
                    className="mt-1 bg-secondary border-border"
                  />
                </div>
                <div>
                  <Label className="text-sm">Bank Name</Label>
                  <Input
                    value={config.bank_name}
                    onChange={(e) => updateField("bank_name", e.target.value)}
                    className="mt-1 bg-secondary border-border"
                  />
                </div>
                <div>
                  <Label className="text-sm">Account Number</Label>
                  <Input
                    value={config.account_number}
                    onChange={(e) => updateField("account_number", e.target.value)}
                    className="mt-1 bg-secondary border-border"
                  />
                </div>
                <div>
                  <Label className="text-sm">IFSC Code</Label>
                  <Input
                    value={config.ifsc_code}
                    onChange={(e) => updateField("ifsc_code", e.target.value)}
                    className="mt-1 bg-secondary border-border"
                  />
                </div>
              </div>
            </div>
          </AnimatedSection>

          {/* Preview */}
          <AnimatedSection delay={400}>
            <div className="bg-card border border-border rounded-xl p-5 md:p-6 lg:col-span-2">
              <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2 text-sm md:text-base">
                <Eye size={16} className="text-primary" /> Preview
              </h2>
              <div className="bg-secondary/30 rounded-lg p-4 md:p-6 border border-border">
                {config.badge_text && (
                  <span className="inline-block px-3 py-1 rounded-md bg-destructive text-destructive-foreground text-xs font-bold mb-3">
                    {config.badge_text}
                  </span>
                )}
                <h3 className="font-display text-lg md:text-xl font-bold text-foreground mb-2">
                  Product Title {config.headline_suffix}
                </h3>
                <p className="text-muted-foreground text-sm mb-4">Product description will appear here...</p>
                <div className="flex items-center gap-3 mb-4">
                  <span className="font-display text-2xl font-bold text-foreground">₹1,999</span>
                  {config.show_discount_badge && <span className="px-2 py-1 rounded-md bg-destructive text-destructive-foreground text-xs font-bold">50% OFF</span>}
                </div>
                <Button className="w-full bg-gradient-gold text-primary-foreground font-semibold h-11 mb-3">
                  {config.cta_text || "Buy Now"} — ₹1,999
                </Button>
                <p className="text-xs text-muted-foreground text-center mb-3">{config.footer_text}</p>
                <div className="grid grid-cols-2 gap-2">
                  {config.features.filter(Boolean).map((f, i) => (
                    <p key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                      <CheckCircle size={12} className="text-primary flex-shrink-0" /> {f}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </main>
    </div>
  );
};

export default AdminLandingTemplate;
