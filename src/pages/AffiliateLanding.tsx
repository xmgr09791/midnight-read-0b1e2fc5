import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Star, Play, FileDown, Shield, CheckCircle, Loader2, User, Upload } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const typeIcons: Record<string, any> = { course: Play, template: FileDown, ebook: FileDown };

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

const AffiliateLanding = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const ref = searchParams.get("ref") || "";

  const [product, setProduct] = useState<any>(null);
  const [partner, setPartner] = useState<any>(null);
  const [template, setTemplate] = useState(defaultTemplate);
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"gateway" | "manual">("gateway");
  const [manualName, setManualName] = useState("");
  const [manualTxnId, setManualTxnId] = useState("");
  const [manualScreenshot, setManualScreenshot] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!productId) return;
      const [prodRes, templateRes] = await Promise.all([
        supabase.from("products").select("*").eq("id", productId).maybeSingle(),
        supabase.from("site_settings").select("value").eq("key", "landing_template").maybeSingle(),
      ]);
      setProduct(prodRes.data);
      if (templateRes.data?.value) {
        try {
          const parsed = typeof templateRes.data.value === "string" ? JSON.parse(templateRes.data.value) : templateRes.data.value;
          setTemplate({ ...defaultTemplate, ...parsed });
        } catch { /* use default */ }
      }
      if (ref) {
        const { data: profiles } = await supabase.from("profiles").select("id, full_name, avatar_url");
        const matched = profiles?.find((p: any) => p.id.startsWith(ref));
        if (matched) setPartner(matched);
      }
      setLoading(false);
    };
    fetchData();
  }, [productId, ref]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin text-primary" size={32} /></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="font-display text-3xl font-bold text-foreground mb-4">Product Not Found</h1>
            <Link to="/products"><Button className="bg-gradient-gold text-primary-foreground btn-press">Browse Products</Button></Link>
          </div>
        </div>
      </div>
    );
  }

  const TypeIcon = typeIcons[product.category] || Play;
  const salePrice = product.sale_price || product.price;
  const originalPrice = product.sale_price ? product.price : null;
  const discount = originalPrice ? Math.round(((originalPrice - salePrice) / originalPrice) * 100) : 0;

  const uploadScreenshot = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}_${Date.now()}.${fileExt}`;
      const filePath = `payment-screenshots/${fileName}`;
      const { error } = await supabase.storage.from("payment-proofs").upload(filePath, file, { upsert: true });
      if (error) { console.error("Screenshot upload error:", error); return null; }
      const { data: urlData } = supabase.storage.from("payment-proofs").getPublicUrl(filePath);
      return urlData?.publicUrl || null;
    } catch (err) { console.error("Upload failed:", err); return null; }
  };

  const createOrder = async (paymentType: string, txnId?: string, screenshotUrl?: string | null) => {
    if (!user) { toast.error("Please login to purchase"); return false; }
    
    const orderData: any = {
      user_id: user.id,
      product_id: product.id,
      amount: salePrice,
      status: paymentType === "manual" ? "pending" : "completed",
      payment_method: paymentType,
    };
    if (paymentType === "manual") {
      if (txnId) orderData.transaction_id = txnId;
      if (manualName) orderData.payer_name = manualName;
      if (screenshotUrl) orderData.screenshot_url = screenshotUrl;
      if (partner?.id) orderData.referral_partner_id = partner.id;
    }

    const { error, data } = await supabase.from("orders").insert(orderData).select();
    if (error) {
      // Fallback: try minimal fields
      if (error.message.includes('column') || error.code === '42703') {
        const { error: err2 } = await supabase.from("orders").insert({
          user_id: user.id, product_id: product.id, amount: salePrice,
          status: paymentType === "manual" ? "pending" : "completed",
        }).select();
        if (err2) { toast.error("Order failed: " + err2.message); return false; }
        return true;
      }
      toast.error("Order failed: " + error.message); return false;
    }
    return true;
  };

  const handleGatewayPay = async () => {
    setSubmitting(true);
    const ok = await createOrder("gateway");
    setSubmitting(false);
    if (ok) { toast.success("Order placed! 🎉"); setShowCheckout(false); navigate("/dashboard/purchases"); }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName || !manualTxnId) { toast.error("Please fill all required fields"); return; }
    setSubmitting(true);
    let screenshotUrl: string | null = null;
    if (manualScreenshot) { screenshotUrl = await uploadScreenshot(manualScreenshot); }
    const ok = await createOrder("manual", manualTxnId, screenshotUrl);
    setSubmitting(false);
    if (ok) {
      toast.success("Payment proof submitted! 🎉", { description: "Admin will verify within 24 hours." });
      setShowCheckout(false);
      navigate("/dashboard/purchases");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="pt-28 pb-20 px-4 md:px-6">
        <div className="container mx-auto max-w-md">
          {/* Partner Section - Centered Avatar */}
          {partner && template.show_partner_section && (
            <AnimatedSection>
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-muted flex items-center justify-center overflow-hidden shadow-lg ring-4 ring-background">
                  {partner.avatar_url ? (
                    <img src={partner.avatar_url} alt={partner.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <User size={32} className="text-muted-foreground" />
                  )}
                </div>
                <p className="mt-4 text-sm text-muted-foreground tracking-wide">
                  Recommended by <span className="font-semibold text-foreground">{partner.full_name || "Partner"}</span>
                </p>
              </div>
            </AnimatedSection>
          )}

          {/* Product Card */}
          <AnimatedSection delay={100}>
            <div className="bg-card rounded-2xl shadow-xl overflow-hidden border border-border/50">
              {product.image_url && (
                <div className="p-6 pb-0 flex justify-center">
                  <img src={product.image_url} alt={product.title} className="w-full max-w-[280px] h-auto object-contain rounded-lg" />
                </div>
              )}
              <div className="p-6 pt-5">
                {(template.show_discount_badge && discount > 0 || template.badge_text) && (
                  <div className="flex items-center gap-2 mb-3">
                    {template.show_discount_badge && discount > 0 && <span className="px-2 py-1 rounded-md bg-destructive text-destructive-foreground text-xs font-bold">{discount}% OFF</span>}
                    {template.badge_text && <span className="px-2 py-1 rounded-md bg-primary text-primary-foreground text-xs font-semibold">{template.badge_text}</span>}
                  </div>
                )}
                <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground leading-tight mb-2">
                  {product.title} {template.headline_suffix}
                </h1>
                {(product.description || product.short_description) && (
                  <p className="text-sm text-muted-foreground mb-4">{product.description || product.short_description}</p>
                )}
                <div className="flex items-baseline gap-3 mb-5">
                  <span className="font-display text-3xl font-bold text-foreground">₹{Number(salePrice).toLocaleString()}</span>
                  {originalPrice && <span className="text-base text-muted-foreground line-through">₹{Number(originalPrice).toLocaleString()}</span>}
                </div>
                <Button
                  onClick={() => setShowCheckout(true)}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-12 text-base rounded-xl shadow-md"
                >
                  {template.cta_text || "Buy Now"}
                </Button>
                <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground mt-4">
                  <Shield size={14} /><span>{template.footer_text}</span>
                </div>
                {template.features.filter(Boolean).length > 0 && (
                  <div className="border-t border-border mt-5 pt-4 grid grid-cols-2 gap-2">
                    {template.features.filter(Boolean).map((f, i) => (
                      <p key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                        <CheckCircle size={12} className="text-primary flex-shrink-0" /> {f}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-foreground">Choose Payment Method</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="bg-secondary/50 rounded-lg p-3 flex justify-between items-center">
              <span className="text-sm text-foreground font-medium">{product.title}</span>
              <span className="font-display font-bold text-primary">₹{Number(salePrice).toLocaleString()}</span>
            </div>
            <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as "gateway" | "manual")} className="space-y-3">
              {template.show_gateway_payment && (
              <div className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${paymentMethod === "gateway" ? "border-primary bg-primary/5" : "border-border"}`}>
                <RadioGroupItem value="gateway" id="gw" />
                <Label htmlFor="gw" className="flex-1 cursor-pointer">
                  <p className="font-semibold text-foreground text-sm">💳 Payment Gateway</p>
                  <p className="text-xs text-muted-foreground mt-0.5">UPI, Card, Net Banking</p>
                </Label>
              </div>
              )}
              {template.show_manual_payment && (
              <div className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${paymentMethod === "manual" ? "border-primary bg-primary/5" : "border-border"}`}>
                <RadioGroupItem value="manual" id="mn" />
                <Label htmlFor="mn" className="flex-1 cursor-pointer">
                  <p className="font-semibold text-foreground text-sm">🏦 Manual Payment</p>
                  <p className="text-xs text-muted-foreground mt-0.5">UPI/Bank Transfer & proof</p>
                </Label>
              </div>
              )}
            </RadioGroup>

            {paymentMethod === "gateway" && template.show_gateway_payment && (
              <Button onClick={handleGatewayPay} disabled={submitting} className="w-full bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold h-11 btn-press">
                {submitting ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
                Pay ₹{Number(salePrice).toLocaleString()} Now
              </Button>
            )}

            {paymentMethod === "manual" && template.show_manual_payment && (
              <form onSubmit={handleManualSubmit} className="space-y-3">
                <div className="bg-secondary/50 rounded-lg p-4">
                  <p className="text-sm font-semibold text-foreground mb-2">Payment Details:</p>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>UPI: <span className="text-foreground font-mono">{template.upi_id}</span></p>
                    <p>Bank: <span className="text-foreground">{template.bank_name}</span></p>
                    <p>A/C: <span className="text-foreground font-mono">{template.account_number}</span></p>
                    <p>IFSC: <span className="text-foreground font-mono">{template.ifsc_code}</span></p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-foreground">Your Name *</Label>
                  <Input value={manualName} onChange={(e) => setManualName(e.target.value)} placeholder="Full name" className="mt-1 bg-secondary border-border" required />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Transaction ID / UTR *</Label>
                  <Input value={manualTxnId} onChange={(e) => setManualTxnId(e.target.value)} placeholder="Enter transaction ID" className="mt-1 bg-secondary border-border" required />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Payment Screenshot (Optional)</Label>
                  <Input type="file" accept="image/*" onChange={(e) => setManualScreenshot(e.target.files?.[0] || null)} className="mt-1 bg-secondary border-border" />
                  {manualScreenshot && (
                    <p className="text-xs text-primary mt-1 flex items-center gap-1"><Upload size={12} /> {manualScreenshot.name}</p>
                  )}
                </div>
                <Button type="submit" disabled={submitting} className="w-full bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold h-11 btn-press">
                  {submitting ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
                  Submit Payment Proof
                </Button>
              </form>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default AffiliateLanding;
