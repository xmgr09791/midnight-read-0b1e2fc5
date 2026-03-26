import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";
import Card3D from "@/components/Card3D";
import { Button } from "@/components/ui/button";
import { Star, Users, Play, FileDown, Shield, CheckCircle, ArrowLeft, Loader2, Upload } from "lucide-react";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const typeIcons: Record<string, any> = { course: Play, template: FileDown, ebook: FileDown };

const ProductDetail = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"gateway" | "manual">("gateway");
  const [manualName, setManualName] = useState("");
  const [manualTxnId, setManualTxnId] = useState("");
  const [manualScreenshot, setManualScreenshot] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) console.error("Product fetch error:", error);
      setProduct(data);
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="font-display text-4xl font-bold text-foreground mb-4">Product Not Found</h1>
            <Link to="/products">
              <Button className="bg-gradient-gold text-primary-foreground btn-press">
                <ArrowLeft size={16} className="mr-2" /> Back to Products
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const TypeIcon = typeIcons[product.category] || Play;
  const salePrice = product.sale_price || product.price;
  const originalPrice = product.sale_price ? product.price : null;
  const discount = originalPrice ? Math.round(((originalPrice - salePrice) / originalPrice) * 100) : 0;
  const features = product.features || ["Lifetime Access", "Certificate", "Community Access"];

  const uploadScreenshot = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}_${Date.now()}.${fileExt}`;
      const filePath = `payment-screenshots/${fileName}`;
      
      const { error } = await supabase.storage
        .from("payment-proofs")
        .upload(filePath, file, { upsert: true });
      
      if (error) {
        console.error("Screenshot upload error:", error);
        return null;
      }
      
      const { data: urlData } = supabase.storage
        .from("payment-proofs")
        .getPublicUrl(filePath);
      
      return urlData?.publicUrl || null;
    } catch (err) {
      console.error("Upload failed:", err);
      return null;
    }
  };

  const createOrder = async (paymentType: string, txnId?: string, screenshotUrl?: string | null) => {
    if (!user) {
      toast.error("Please login to purchase");
      return false;
    }
    
    const orderData: any = {
      user_id: user.id,
      product_id: product.id,
      amount: salePrice,
      status: paymentType === "manual" ? "pending" : "completed",
      payment_method: paymentType,
    };

    // Add manual payment fields if available
    if (paymentType === "manual") {
      if (txnId) orderData.transaction_id = txnId;
      if (manualName) orderData.payer_name = manualName;
      if (screenshotUrl) orderData.screenshot_url = screenshotUrl;
    }

    const { error, data } = await supabase.from("orders").insert(orderData).select();
    console.log("Order insert result:", { data, error, orderData });
    
    if (error) {
      console.error("Order creation error:", error.message, error.code);
      
      // If column doesn't exist, retry with minimal fields
      if (error.message.includes('column') || error.code === '42703') {
        const { error: err2 } = await supabase.from("orders").insert({
          user_id: user.id,
          product_id: product.id,
          amount: salePrice,
          status: paymentType === "manual" ? "pending" : "completed",
        }).select();
        if (err2) {
          toast.error("Order failed: " + err2.message, { duration: 5000 });
          return false;
        }
        return true;
      }
      
      toast.error("Order failed: " + error.message, { duration: 5000 });
      return false;
    }
    
    return true;
  };

  const handleGatewayPay = async () => {
    setSubmitting(true);
    const ok = await createOrder("gateway");
    setSubmitting(false);
    if (ok) {
      toast.success("Order placed successfully! 🎉");
      setShowCheckout(false);
      navigate("/dashboard/purchases");
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName || !manualTxnId) {
      toast.error("Please fill all required fields");
      return;
    }
    setSubmitting(true);
    
    let screenshotUrl: string | null = null;
    if (manualScreenshot) {
      screenshotUrl = await uploadScreenshot(manualScreenshot);
    }
    
    const ok = await createOrder("manual", manualTxnId, screenshotUrl);
    setSubmitting(false);
    if (ok) {
      toast.success("Payment proof submitted! 🎉", { description: "Admin will verify within 24 hours." });
      setShowCheckout(false);
      setManualName("");
      setManualTxnId("");
      setManualScreenshot(null);
      navigate("/dashboard/purchases");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-28 pb-20 px-6">
        <div className="container mx-auto max-w-5xl">
          <AnimatedSection>
            <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 nav-link-animated">
              <ArrowLeft size={16} /> Back to Products
            </Link>
          </AnimatedSection>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <AnimatedSection delay={100}>
                <div className="h-64 bg-secondary rounded-2xl relative overflow-hidden shine-effect">
                  {product.image_url && (
                    <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/90 text-primary-foreground text-sm font-semibold">
                      <TypeIcon size={14} />
                      {(product.category || "course").charAt(0).toUpperCase() + (product.category || "course").slice(1)}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-sm font-bold">
                        {discount}% OFF
                      </span>
                    </div>
                  )}
                </div>
              </AnimatedSection>

              <AnimatedSection delay={200}>
                <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">{product.title}</h1>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-1">
                    <Star size={16} className="fill-primary text-primary" />
                    <span className="font-medium text-foreground">4.5</span>
                  </div>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={300}>
                <div className="bg-gradient-card border border-border rounded-xl p-6">
                  <h2 className="font-display font-semibold text-foreground mb-3">About This Product</h2>
                  <p className="text-muted-foreground leading-relaxed">{product.description || product.short_description || "Premium digital product with lifetime access."}</p>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={400}>
                <div className="bg-gradient-card border border-border rounded-xl p-6">
                  <h2 className="font-display font-semibold text-foreground mb-4">What's Included</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Array.isArray(features) ? features : ["Lifetime Access", "Certificate", "Community Access"]).map((f: string, i: number) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle size={16} className="text-primary flex-shrink-0" />
                        <span className="text-sm text-foreground">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </AnimatedSection>
            </div>

            <div className="lg:col-span-1">
              <AnimatedSection delay={200}>
                <Card3D>
                  <div className="bg-gradient-card border border-gold/20 rounded-2xl p-6 sticky top-28 animate-glow-pulse">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="font-display text-3xl font-bold text-foreground">₹{Number(salePrice).toLocaleString()}</span>
                      {originalPrice && (
                        <span className="text-lg text-muted-foreground line-through">₹{Number(originalPrice).toLocaleString()}</span>
                      )}
                    </div>

                    {discount > 0 && (
                      <div className="bg-primary/10 rounded-lg px-3 py-2 mb-6">
                        <p className="text-sm text-primary font-medium">🔥 {discount}% discount — Limited time offer!</p>
                      </div>
                    )}

                    <Button
                      onClick={() => setShowCheckout(true)}
                      className="w-full bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold h-12 text-base btn-press glow-gold mb-3"
                    >
                      Buy Now
                    </Button>

                    <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground mt-4">
                      <Shield size={14} />
                      <span>Secure Payment · Instant Access</span>
                    </div>

                    <div className="border-t border-border mt-6 pt-4 space-y-2">
                      <p className="text-xs text-muted-foreground flex items-center gap-2"><CheckCircle size={12} className="text-primary" /> Lifetime access</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-2"><CheckCircle size={12} className="text-primary" /> Money-back guarantee</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-2"><CheckCircle size={12} className="text-primary" /> Certificate of completion</p>
                    </div>
                  </div>
                </Card3D>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      {/* Checkout Dialog */}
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
              <div className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${paymentMethod === "gateway" ? "border-primary bg-primary/5" : "border-border"}`}>
                <RadioGroupItem value="gateway" id="gateway" />
                <Label htmlFor="gateway" className="flex-1 cursor-pointer">
                  <p className="font-semibold text-foreground text-sm">💳 Payment Gateway</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Pay instantly via UPI, Card, Net Banking</p>
                </Label>
              </div>
              <div className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${paymentMethod === "manual" ? "border-primary bg-primary/5" : "border-border"}`}>
                <RadioGroupItem value="manual" id="manual" />
                <Label htmlFor="manual" className="flex-1 cursor-pointer">
                  <p className="font-semibold text-foreground text-sm">🏦 Manual Payment</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Pay via UPI/Bank Transfer & upload proof</p>
                </Label>
              </div>
            </RadioGroup>

            {paymentMethod === "gateway" && (
              <div className="space-y-3 animate-slide-up">
                <div className="bg-secondary/50 rounded-lg p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-3">You'll be redirected to a secure payment page</p>
                  <div className="flex items-center justify-center gap-3 text-xs text-muted-foreground">
                    <span className="bg-secondary px-2 py-1 rounded">UPI</span>
                    <span className="bg-secondary px-2 py-1 rounded">Card</span>
                    <span className="bg-secondary px-2 py-1 rounded">Net Banking</span>
                    <span className="bg-secondary px-2 py-1 rounded">Wallet</span>
                  </div>
                </div>
                <Button onClick={handleGatewayPay} disabled={submitting} className="w-full bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold h-11 btn-press">
                  {submitting ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
                  Pay ₹{Number(salePrice).toLocaleString()} Now
                </Button>
              </div>
            )}

            {paymentMethod === "manual" && (
              <form onSubmit={handleManualSubmit} className="space-y-3 animate-slide-up">
                <div className="bg-secondary/50 rounded-lg p-4">
                  <p className="text-sm font-semibold text-foreground mb-2">Payment Details:</p>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>UPI: <span className="text-foreground font-mono">skilzoo@upi</span></p>
                    <p>Bank: <span className="text-foreground">State Bank of India</span></p>
                    <p>A/C: <span className="text-foreground font-mono">1234567890</span></p>
                    <p>IFSC: <span className="text-foreground font-mono">SBIN0001234</span></p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm text-foreground">Your Name *</Label>
                  <Input value={manualName} onChange={(e) => setManualName(e.target.value)} placeholder="Full name" className="mt-1 bg-secondary border-border input-glow" required />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Transaction ID / UTR *</Label>
                  <Input value={manualTxnId} onChange={(e) => setManualTxnId(e.target.value)} placeholder="Enter transaction ID" className="mt-1 bg-secondary border-border input-glow" required />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Payment Screenshot (Optional)</Label>
                  <div className="mt-1 relative">
                    <Input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => setManualScreenshot(e.target.files?.[0] || null)} 
                      className="bg-secondary border-border" 
                    />
                    {manualScreenshot && (
                      <p className="text-xs text-primary mt-1 flex items-center gap-1">
                        <Upload size={12} /> {manualScreenshot.name}
                      </p>
                    )}
                  </div>
                </div>

                <Button type="submit" disabled={submitting} className="w-full bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold h-11 btn-press">
                  {submitting ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
                  Submit Payment Proof
                </Button>
                <p className="text-xs text-muted-foreground text-center">Admin will verify & grant access within 24 hours</p>
              </form>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default ProductDetail;
