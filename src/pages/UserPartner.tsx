import DashboardSidebar from "@/components/DashboardSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, CheckCircle, Clock, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const UserPartner = () => {
  const { user } = useAuth();
  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState("");
  const [socialLink, setSocialLink] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("partner_applications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      setApplication(data);
      setLoading(false);
    };
    fetch();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    const fullName = user.user_metadata?.full_name || user.email || "";
    const email = user.email || "";
    const { error } = await supabase.from("partner_applications").insert({
      user_id: user.id,
      full_name: fullName,
      email: email,
      social_links: socialLink,
      experience: method,
    });
    setSubmitting(false);
    if (error) {
      console.error("Partner application error:", error);
      toast.error("Failed to submit: " + error.message);
    } else {
      toast.success("Application submitted!");
      // Refetch
      const { data } = await supabase
        .from("partner_applications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      setApplication(data);
    }
  };

  if (loading) return <div className="flex min-h-screen bg-background"><DashboardSidebar /><main className="flex-1 p-4 pt-16 md:p-8 flex items-center justify-center text-muted-foreground">Loading...</main></div>;

  const hasApplied = !!application;
  const status = application?.status;

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8">
        <AnimatedSection>
          <div className="mb-8">
            <h1 className="font-display text-2xl font-bold text-foreground">Partner Program</h1>
            <p className="text-muted-foreground mt-1">Apply to become a partner and earn commissions</p>
          </div>
        </AnimatedSection>

        <div className="max-w-xl">
          <AnimatedSection delay={100}>
            <div className="bg-card border border-border rounded-xl p-6 mb-6">
              <h2 className="font-display font-semibold text-foreground mb-3">Why Become a Partner?</h2>
              <div className="space-y-2">
                {["Earn commission on every sale", "Auto-generated landing pages", "Real-time analytics", "Weekly payouts"].map((b, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-foreground">
                    <CheckCircle size={14} className="text-primary" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          </AnimatedSection>

          {hasApplied ? (
            <AnimatedSection delay={200}>
              <div className="bg-card border border-border rounded-xl p-6 text-center">
                {status === "approved" && (
                  <>
                    <CheckCircle size={40} className="mx-auto text-primary mb-3" />
                    <h3 className="font-display font-semibold text-foreground mb-1">Application Approved! 🎉</h3>
                    <p className="text-sm text-muted-foreground mb-4">You can now access the Partner Dashboard from the sidebar</p>
                    <Button asChild className="bg-accent text-accent-foreground"><a href="/dashboard/partner/overview">Go to Partner Dashboard</a></Button>
                  </>
                )}
                {status === "pending" && (
                  <>
                    <Clock size={40} className="mx-auto text-accent mb-3" />
                    <h3 className="font-display font-semibold text-foreground mb-1">Application Under Review</h3>
                    <p className="text-sm text-muted-foreground">We'll notify you once your application is reviewed</p>
                  </>
                )}
                {status === "rejected" && (
                  <>
                    <XCircle size={40} className="mx-auto text-destructive mb-3" />
                    <h3 className="font-display font-semibold text-foreground mb-1">Application Rejected</h3>
                    <p className="text-sm text-muted-foreground">You can re-apply after improving your profile</p>
                  </>
                )}
              </div>
            </AnimatedSection>
          ) : (
            <AnimatedSection delay={200}>
              <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="font-display font-semibold text-foreground mb-4">Apply Now</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label className="text-sm text-foreground">Your Promotion Method</Label>
                    <Input value={method} onChange={(e) => setMethod(e.target.value)} placeholder="e.g. YouTube Channel, Instagram, Blog" className="mt-1 bg-secondary border-border" required />
                  </div>
                  <div>
                    <Label className="text-sm text-foreground">Social Media / Website Link</Label>
                    <Input value={socialLink} onChange={(e) => setSocialLink(e.target.value)} placeholder="https://..." className="mt-1 bg-secondary border-border" required />
                  </div>
                  <div>
                    <Label className="text-sm text-foreground">Why should we approve you?</Label>
                    <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Tell us about your audience and reach..." className="mt-1 bg-secondary border-border" required />
                  </div>
                  <Button type="submit" disabled={submitting} className="w-full bg-accent text-accent-foreground hover:opacity-90 font-semibold">
                    {submitting ? "Submitting..." : "Submit Application"} <ArrowRight size={16} className="ml-2" />
                  </Button>
                </form>
              </div>
            </AnimatedSection>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserPartner;
