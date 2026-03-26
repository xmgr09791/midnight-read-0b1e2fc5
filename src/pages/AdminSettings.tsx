import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Save, ShieldCheck, CreditCard, Banknote, Smartphone, Building2, QrCode, Copy, Check, Loader2, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  // Settings state
  const [otpEnabled, setOtpEnabled] = useState(false);
  const [paymentMode, setPaymentMode] = useState<"auto" | "manual" | "both">("both");
  const [razorpayEnabled, setRazorpayEnabled] = useState(true);
  const [razorpayKeyId, setRazorpayKeyId] = useState("");
  const [razorpaySecret, setRazorpaySecret] = useState("");
  const [upiId, setUpiId] = useState("skilzoo@upi");
  const [bankName, setBankName] = useState("State Bank of India");
  const [bankAccountName, setBankAccountName] = useState("Skilzoo Pvt Ltd");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankIfsc, setBankIfsc] = useState("");
  const [platformName, setPlatformName] = useState("Skilzoo");
  const [supportEmail, setSupportEmail] = useState("help@skilzoo.com");
  const [commissionRate, setCommissionRate] = useState("50");
  const [platformDescription, setPlatformDescription] = useState("Premium digital products marketplace");
  const [kycEnabled, setKycEnabled] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from("platform_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (data) {
        setOtpEnabled(data.two_factor_enabled || false);
        setPaymentMode((data.payment_gateway_mode as any) || "both");
        setRazorpayKeyId(data.razorpay_key_id || "");
        setRazorpaySecret(data.razorpay_key_secret || "");
        setUpiId(data.upi_id || "skilzoo@upi");
        setBankName(data.bank_name || "State Bank of India");
        setBankAccountName(data.bank_account_name || "Skilzoo Pvt Ltd");
        setBankAccountNumber(data.bank_account_number || "");
        setBankIfsc(data.bank_ifsc || "");
        setPlatformName(data.platform_name || "Skilzoo");
        setSupportEmail(data.support_email || "help@skilzoo.com");
        setCommissionRate(String(data.commission_rate || 50));
        setPlatformDescription(data.platform_description || "");
        setKycEnabled(data.kyc_enabled || false);
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("platform_settings")
      .update({
        two_factor_enabled: otpEnabled,
        payment_gateway_mode: paymentMode,
        razorpay_key_id: razorpayKeyId || null,
        razorpay_key_secret: razorpaySecret || null,
        upi_id: upiId,
        bank_name: bankName,
        bank_account_name: bankAccountName,
        bank_account_number: bankAccountNumber || null,
        bank_ifsc: bankIfsc || null,
        platform_name: platformName,
        support_email: supportEmail,
        commission_rate: parseFloat(commissionRate) || 50,
        platform_description: platformDescription,
        kyc_enabled: kycEnabled,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    setSaving(false);
    if (error) toast.error("Failed to save: " + error.message);
    else toast.success("Settings saved successfully!");
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label} copied!`);
    setTimeout(() => setCopied(null), 2000);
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
          <div className="mb-6 md:mb-8">
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground mt-1 text-sm">Platform configuration</p>
          </div>
        </AnimatedSection>

        <div className="max-w-2xl space-y-4 md:space-y-6">
          {/* 2FA OTP Toggle */}
          <AnimatedSection delay={50}>
            <div className="bg-gradient-card border border-border rounded-xl p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center flex-shrink-0">
                    <ShieldCheck size={20} className="text-destructive" />
                  </div>
                  <div>
                    <h2 className="font-display font-semibold text-foreground text-sm md:text-base">Admin 2FA / OTP</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Admin login ke liye 2-Factor Authentication</p>
                  </div>
                </div>
                <Switch checked={otpEnabled} onCheckedChange={setOtpEnabled} />
              </div>
              {!otpEnabled && (
                <p className="text-xs text-destructive mt-3 bg-destructive/5 px-3 py-2 rounded-lg">
                  ⚠️ Warning: 2FA disabled — admin login without OTP verification
                </p>
              )}
            </div>
          </AnimatedSection>

          {/* Payment Gateway Mode */}
          <AnimatedSection delay={80}>
            <div className="bg-gradient-card border border-border rounded-xl p-4 md:p-6">
              <div className="flex items-center gap-3 md:gap-4 mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <CreditCard size={20} className="text-primary" />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-foreground text-sm md:text-base">Payment Gateway Mode</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">Choose payment collection method</p>
                </div>
              </div>

              <Tabs value={paymentMode} onValueChange={(v) => setPaymentMode(v as any)} className="w-full">
                <TabsList className="grid grid-cols-3 w-full bg-secondary/50">
                  <TabsTrigger value="auto" className="text-xs md:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <Smartphone size={14} className="mr-1.5 hidden sm:inline" />Auto
                  </TabsTrigger>
                  <TabsTrigger value="manual" className="text-xs md:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <Banknote size={14} className="mr-1.5 hidden sm:inline" />Manual
                  </TabsTrigger>
                  <TabsTrigger value="both" className="text-xs md:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    Both
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="auto" className="mt-4">
                  <p className="text-xs text-muted-foreground bg-accent/5 px-3 py-2 rounded-lg">✅ Razorpay auto-payment enabled</p>
                </TabsContent>
                <TabsContent value="manual" className="mt-4">
                  <p className="text-xs text-muted-foreground bg-accent/5 px-3 py-2 rounded-lg">📱 Manual payment only — UPI/Bank Transfer</p>
                </TabsContent>
                <TabsContent value="both" className="mt-4">
                  <p className="text-xs text-muted-foreground bg-accent/5 px-3 py-2 rounded-lg">🔄 Both options available</p>
                </TabsContent>
              </Tabs>
            </div>
          </AnimatedSection>

          {/* Razorpay Settings */}
          {(paymentMode === "auto" || paymentMode === "both") && (
            <AnimatedSection delay={100}>
              <div className="bg-gradient-card border border-border rounded-xl p-4 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-semibold text-foreground text-sm md:text-base flex items-center gap-2">
                    <Smartphone size={18} className="text-primary" /> Razorpay Gateway
                  </h2>
                  <Switch checked={razorpayEnabled} onCheckedChange={setRazorpayEnabled} />
                </div>
                {razorpayEnabled ? (
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm text-foreground">Razorpay Key ID</Label>
                      <Input value={razorpayKeyId} onChange={e => setRazorpayKeyId(e.target.value)} placeholder="rzp_live_xxxxxxxx" className="mt-1 bg-secondary border-border input-glow" />
                    </div>
                    <div>
                      <Label className="text-sm text-foreground">Razorpay Secret</Label>
                      <Input type="password" value={razorpaySecret} onChange={e => setRazorpaySecret(e.target.value)} placeholder="••••••••" className="mt-1 bg-secondary border-border input-glow" />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-destructive bg-destructive/5 px-3 py-2 rounded-lg">⚠️ Razorpay disabled</p>
                )}
              </div>
            </AnimatedSection>
          )}

          {/* Manual Payment Settings */}
          {(paymentMode === "manual" || paymentMode === "both") && (
            <AnimatedSection delay={150}>
              <div className="bg-gradient-card border border-border rounded-xl p-4 md:p-6">
                <h2 className="font-display font-semibold text-foreground mb-4 text-sm md:text-base flex items-center gap-2">
                  <Banknote size={18} className="text-primary" /> Manual Payment Details
                </h2>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm text-foreground flex items-center gap-1.5"><QrCode size={14} /> UPI ID</Label>
                    <div className="flex gap-2 mt-1">
                      <Input value={upiId} onChange={e => setUpiId(e.target.value)} className="bg-secondary border-border input-glow flex-1" />
                      <Button variant="outline" size="icon" className="shrink-0" onClick={() => copyToClipboard(upiId, "UPI ID")}>
                        {copied === "UPI ID" ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm text-foreground flex items-center gap-1.5"><Building2 size={14} /> Account Holder</Label>
                      <Input value={bankAccountName} onChange={e => setBankAccountName(e.target.value)} className="mt-1 bg-secondary border-border input-glow" />
                    </div>
                    <div>
                      <Label className="text-sm text-foreground">Account Number</Label>
                      <div className="flex gap-2 mt-1">
                        <Input value={bankAccountNumber} onChange={e => setBankAccountNumber(e.target.value)} className="bg-secondary border-border input-glow flex-1" />
                        <Button variant="outline" size="icon" className="shrink-0" onClick={() => copyToClipboard(bankAccountNumber, "Account")}>
                          {copied === "Account" ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm text-foreground">IFSC Code</Label>
                      <div className="flex gap-2 mt-1">
                        <Input value={bankIfsc} onChange={e => setBankIfsc(e.target.value)} className="bg-secondary border-border input-glow flex-1" />
                        <Button variant="outline" size="icon" className="shrink-0" onClick={() => copyToClipboard(bankIfsc, "IFSC")}>
                          {copied === "IFSC" ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-foreground">Bank Name</Label>
                      <Input value={bankName} onChange={e => setBankName(e.target.value)} className="mt-1 bg-secondary border-border input-glow" />
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          )}

          {/* KYC Toggle */}
          <AnimatedSection delay={180}>
            <div className="bg-gradient-card border border-border rounded-xl p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <UserCheck size={20} className="text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display font-semibold text-foreground text-sm md:text-base">User KYC Verification</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Users ko Aadhaar/PAN submit karna hoga</p>
                  </div>
                </div>
                <Switch checked={kycEnabled} onCheckedChange={setKycEnabled} />
              </div>
              {kycEnabled && (
                <p className="text-xs text-primary mt-3 bg-primary/5 px-3 py-2 rounded-lg">
                  ✅ KYC enabled — Users will see KYC section in their settings
                </p>
              )}
            </div>
          </AnimatedSection>

          {/* General Settings */}
          <AnimatedSection delay={200}>
            <div className="bg-gradient-card border border-border rounded-xl p-4 md:p-6">
              <h2 className="font-display font-semibold text-foreground mb-4 text-sm md:text-base">General Settings</h2>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm text-foreground">Platform Name</Label>
                  <Input value={platformName} onChange={e => setPlatformName(e.target.value)} className="mt-1 bg-secondary border-border input-glow" />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Support Email</Label>
                  <Input value={supportEmail} onChange={e => setSupportEmail(e.target.value)} className="mt-1 bg-secondary border-border input-glow" />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Commission Rate (%)</Label>
                  <Input value={commissionRate} onChange={e => setCommissionRate(e.target.value)} type="number" className="mt-1 bg-secondary border-border input-glow" />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Platform Description</Label>
                  <Textarea value={platformDescription} onChange={e => setPlatformDescription(e.target.value)} className="mt-1 bg-secondary border-border" />
                </div>
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={300}>
            <Button onClick={handleSave} disabled={saving} className="bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold btn-press w-full sm:w-auto">
              {saving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </AnimatedSection>
        </div>
      </main>
    </div>
  );
};

export default AdminSettings;