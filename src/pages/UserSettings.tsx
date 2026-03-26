import DashboardSidebar from "@/components/DashboardSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save, ShieldCheck, Loader2 } from "lucide-react";
import ImageUpload from "@/components/ImageUpload";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const UserSettings = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [pan, setPan] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [kycEnabled, setKycEnabled] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setAvatarUrl(profile.avatar_url || "");
      setPhone(profile.phone || "");
      setAadhaar(profile.aadhaar_number || "");
      setPan(profile.pan_number || "");
      setAddress(profile.address || "");
    }
  }, [profile]);

  // Check if KYC is enabled in platform settings
  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase
        .from("platform_settings")
        .select("kyc_enabled")
        .eq("id", 1)
        .maybeSingle();
      setKycEnabled(data?.kyc_enabled || false);
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        avatar_url: avatarUrl || null,
        phone,
        aadhaar_number: aadhaar || null,
        pan_number: pan || null,
        address: address || null,
      })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      toast.error("Failed to save");
    } else {
      toast.success("Settings saved!");
      refreshProfile();
    }
  };

  const kycStatus = profile?.kyc_status || "pending";

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8">
        <AnimatedSection>
          <div className="mb-8">
            <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground mt-1">Manage your profile & preferences</p>
          </div>
        </AnimatedSection>

        <div className="max-w-xl space-y-6">
          <AnimatedSection delay={100}>
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="font-display font-semibold text-foreground mb-4">Profile</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <ImageUpload
                    bucket="avatars"
                    folder={user?.id || "user"}
                    currentUrl={avatarUrl || undefined}
                    onUpload={(url) => setAvatarUrl(url)}
                    onRemove={() => setAvatarUrl("")}
                    size="md"
                    shape="circle"
                  />
                  <div>
                    <p className="text-sm font-medium text-foreground">Profile Photo</p>
                    <p className="text-xs text-muted-foreground">Click to upload (max 5MB)</p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-foreground">Full Name</Label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1 bg-secondary border-border" />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Email</Label>
                  <Input value={user?.email || ""} disabled className="mt-1 bg-secondary border-border opacity-60" />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Phone</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 bg-secondary border-border" />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Address</Label>
                  <Textarea value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 bg-secondary border-border" rows={2} />
                </div>
              </div>
            </div>
          </AnimatedSection>

          {/* KYC Section */}
          {kycEnabled && (
            <AnimatedSection delay={150}>
              <div className="bg-card border border-border rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
                    <ShieldCheck size={18} className="text-primary" /> KYC Verification
                  </h2>
                  <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                    kycStatus === "verified" ? "bg-green-500/10 text-green-600" :
                    kycStatus === "rejected" ? "bg-destructive/10 text-destructive" :
                    "bg-yellow-500/10 text-yellow-600"
                  }`}>
                    {kycStatus === "verified" ? "✅ Verified" : kycStatus === "rejected" ? "❌ Rejected" : "⏳ Pending"}
                  </span>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm text-foreground">Aadhaar Number</Label>
                    <Input
                      value={aadhaar}
                      onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))}
                      placeholder="XXXX XXXX XXXX"
                      className="mt-1 bg-secondary border-border"
                      maxLength={12}
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-foreground">PAN Number</Label>
                    <Input
                      value={pan}
                      onChange={(e) => setPan(e.target.value.toUpperCase().slice(0, 10))}
                      placeholder="ABCDE1234F"
                      className="mt-1 bg-secondary border-border"
                      maxLength={10}
                    />
                  </div>
                </div>
                {kycStatus === "rejected" && (
                  <p className="text-xs text-destructive mt-3 bg-destructive/5 px-3 py-2 rounded-lg">
                    ⚠️ KYC rejected. Please update your details and save again.
                  </p>
                )}
              </div>
            </AnimatedSection>
          )}

          <AnimatedSection delay={200}>
            <Button onClick={handleSave} disabled={saving} className="bg-accent text-accent-foreground hover:opacity-90 font-semibold">
              {saving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </AnimatedSection>
        </div>
      </main>
    </div>
  );
};

export default UserSettings;
