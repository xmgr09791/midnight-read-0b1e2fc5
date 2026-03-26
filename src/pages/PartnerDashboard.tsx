import DashboardSidebar from "@/components/DashboardSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { ShoppingCart, TrendingUp, Wallet, MousePointerClick, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const PartnerDashboard = () => {
  const { user } = useAuth();
  const [commissions, setCommissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const { data } = await supabase
        .from("commissions")
        .select("*, products(title)")
        .eq("partner_id", user.id)
        .order("created_at", { ascending: false });
      setCommissions(data || []);
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const today = new Date().toISOString().slice(0, 10);
  const todayComms = commissions.filter(c => c.created_at?.slice(0, 10) === today);
  const totalEarned = commissions.reduce((s: number, c: any) => s + (c.amount || 0), 0);
  const todayEarned = todayComms.reduce((s: number, c: any) => s + (c.amount || 0), 0);
  const paidOut = commissions.filter(c => c.status === "paid").reduce((s, c) => s + (c.amount || 0), 0);
  const available = totalEarned - paidOut;

  const stats = [
    { icon: CalendarDays, label: "Today's Sales", value: todayComms.length.toString() },
    { icon: TrendingUp, label: "Today's Commission", value: `₹${todayEarned.toLocaleString()}` },
    { icon: ShoppingCart, label: "Total Sales", value: commissions.length.toString() },
    { icon: Wallet, label: "Total Commission", value: `₹${totalEarned.toLocaleString()}` },
    { icon: MousePointerClick, label: "Available Balance", value: `₹${available.toLocaleString()}` },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 md:mb-8">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Partner Dashboard</h1>
              <p className="text-muted-foreground mt-1 text-sm">Track your affiliate performance & earnings</p>
            </div>
            {available > 0 && (
              <Button className="bg-accent text-accent-foreground hover:opacity-90 font-semibold w-full sm:w-auto" onClick={() => toast.success("Withdrawal request submitted!")}>
                <Wallet size={16} className="mr-2" /> Withdraw ₹{available.toLocaleString()}
              </Button>
            )}
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 mb-6 md:mb-8">
          {stats.map((stat, i) => (
            <AnimatedSection key={i} delay={i * 60}>
              <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] md:text-xs text-muted-foreground">{stat.label}</p>
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <stat.icon size={15} className="text-primary" />
                  </div>
                </div>
                <p className="text-lg md:text-xl font-display font-bold text-foreground">{loading ? "..." : stat.value}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>

        {/* Recent Commissions */}
        <AnimatedSection delay={350}>
          <div className="bg-card border border-border rounded-xl p-4 md:p-6 shadow-sm">
            <h2 className="font-display font-semibold text-foreground mb-4 text-sm md:text-base">Recent Commissions</h2>
            {loading ? (
              <p className="text-muted-foreground text-sm">Loading...</p>
            ) : commissions.length === 0 ? (
              <p className="text-muted-foreground text-sm">No commissions yet. Share your links to start earning!</p>
            ) : (
              <div className="divide-y divide-border">
                {commissions.slice(0, 10).map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-3 md:py-3.5">
                    <div>
                      <p className="text-sm font-medium text-foreground">{c.products?.title || "Product"}</p>
                      <p className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</p>
                    </div>
                    <span className="text-sm font-semibold text-accent">+₹{c.amount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
};

export default PartnerDashboard;
