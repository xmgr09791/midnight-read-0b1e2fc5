import DashboardSidebar from "@/components/DashboardSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import Card3D from "@/components/Card3D";
import { ShoppingCart, TrendingUp, Wallet } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const PartnerAnalytics = () => {
  const { user } = useAuth();
  const [commissions, setCommissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("commissions")
        .select("amount, created_at, status")
        .eq("partner_id", user.id);
      setCommissions(data || []);
      setLoading(false);
    };
    fetch();
  }, [user]);

  const totalSales = commissions.length;
  const totalEarned = commissions.reduce((s, c) => s + (c.amount || 0), 0);
  const conversionRate = totalSales > 0 ? "Active" : "No sales";

  const stats = [
    { icon: ShoppingCart, label: "Total Sales", value: totalSales.toString() },
    { icon: TrendingUp, label: "Total Earned", value: `₹${totalEarned.toLocaleString()}` },
    { icon: Wallet, label: "Status", value: conversionRate },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8">
        <AnimatedSection>
          <div className="mb-8">
            <h1 className="font-display text-2xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground mt-1">Track your affiliate performance</p>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((s, i) => (
            <AnimatedSection key={i} delay={i * 100}>
              <Card3D>
                <div className="bg-card border border-border rounded-xl p-6">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                    <s.icon size={20} className="text-primary" />
                  </div>
                  <p className="text-2xl font-display font-bold text-foreground">{loading ? "..." : s.value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
                </div>
              </Card3D>
            </AnimatedSection>
          ))}
        </div>

        <AnimatedSection delay={400}>
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="font-display font-semibold text-foreground mb-4">Commission Breakdown</h2>
            {loading ? (
              <p className="text-muted-foreground text-sm">Loading...</p>
            ) : commissions.length === 0 ? (
              <p className="text-muted-foreground text-sm">No data yet. Start sharing your affiliate links!</p>
            ) : (
              <div className="space-y-3">
                {commissions.slice(0, 10).map((c, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <span className="text-sm text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</span>
                    <span className="text-sm font-semibold text-foreground">₹{c.amount}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${c.status === "paid" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}>{c.status}</span>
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

export default PartnerAnalytics;
