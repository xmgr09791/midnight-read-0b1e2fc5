import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, FileText, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Application {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  social_links: string | null;
  experience: string | null;
  status: string;
  created_at: string;
}

const AdminApplications = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchApplications = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("partner_applications")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setApplications(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchApplications(); }, []);

  const handleAction = async (app: Application, action: "approved" | "rejected") => {
    const { error } = await supabase
      .from("partner_applications")
      .update({ status: action, reviewed_by: user?.id, reviewed_at: new Date().toISOString() })
      .eq("id", app.id);

    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }

    if (action === "approved") {
      await supabase.from("user_roles").insert({ user_id: app.user_id, role: "moderator" }).select();
    }

    toast({ title: action === "approved" ? "Partner Approved! ✅" : "Application Rejected" });
    fetchApplications();
  };

  const pending = applications.filter(a => a.status === "pending").length;

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 md:mb-8">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Partner Applications</h1>
              <p className="text-muted-foreground mt-1 text-sm">Review and manage partner requests</p>
            </div>
            {pending > 0 && (
              <span className="text-xs text-primary font-medium bg-primary/10 px-3 py-1.5 rounded-full self-start">
                {pending} Pending
              </span>
            )}
          </div>
        </AnimatedSection>

        <AnimatedSection delay={100}>
          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={32} /></div>
          ) : applications.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">No applications yet</div>
          ) : (
            <div className="bg-card border border-border rounded-xl p-4 md:p-6">
              <div className="space-y-4">
                {applications.map(app => (
                  <div key={app.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 border-b border-border last:border-0">
                    <div className="flex items-start gap-3 md:gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <FileText size={18} className="text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">{app.full_name}</p>
                        <p className="text-xs text-muted-foreground truncate">{app.email}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {app.experience || "No experience mentioned"} · {new Date(app.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                        {app.social_links && <p className="text-xs text-primary mt-0.5 truncate">{app.social_links}</p>}
                      </div>
                    </div>
                    {app.status === "pending" ? (
                      <div className="flex items-center gap-2 ml-13 sm:ml-0">
                        <Button size="sm" className="bg-gradient-gold text-primary-foreground hover:opacity-90 h-8 text-xs btn-press flex-1 sm:flex-none" onClick={() => handleAction(app, "approved")}>
                          <CheckCircle size={14} className="mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10 h-8 text-xs" onClick={() => handleAction(app, "rejected")}>
                          <XCircle size={14} className="mr-1" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <span className={`text-xs font-medium px-2 py-1 rounded-full self-start sm:self-center ${app.status === "approved" ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"}`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </AnimatedSection>
      </main>
    </div>
  );
};

export default AdminApplications;
