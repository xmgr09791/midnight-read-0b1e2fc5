import DashboardSidebar from "@/components/DashboardSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const PartnerSettings = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone || "");
    }
  }, [profile]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, phone })
      .eq("id", user.id);
    setSaving(false);
    if (error) toast.error("Failed to save");
    else { toast.success("Settings saved!"); refreshProfile(); }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8">
        <AnimatedSection>
          <div className="mb-8">
            <h1 className="font-display text-2xl font-bold text-foreground">Partner Settings</h1>
            <p className="text-muted-foreground mt-1">Manage your partner profile & payout info</p>
          </div>
        </AnimatedSection>

        <div className="max-w-xl space-y-6">
          <AnimatedSection delay={100}>
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="font-display font-semibold text-foreground mb-4">Profile</h2>
              <div className="space-y-4">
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
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={200}>
            <Button onClick={handleSave} disabled={saving} className="bg-accent text-accent-foreground hover:opacity-90 font-semibold">
              <Save size={16} className="mr-2" /> {saving ? "Saving..." : "Save Changes"}
            </Button>
          </AnimatedSection>
        </div>
      </main>
    </div>
  );
};

export default PartnerSettings;
