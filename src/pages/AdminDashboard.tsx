import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Users, Package, TrendingUp, Wallet, FileText, CheckCircle, XCircle, Loader2, CalendarDays, CalendarRange, IndianRupee } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const PIE_COLORS = ["hsl(230, 80%, 56%)", "hsl(160, 70%, 42%)", "hsl(38, 92%, 50%)", "hsl(220, 15%, 75%)"];

const AdminDashboard = () => {
  const [stats, setStats] = useState({ users: 0, products: 0, revenue: 0, payouts: 0 });
  const [salesStats, setSalesStats] = useState({ todaySales: 0, monthSales: 0, totalProfit: 0, todayOrders: 0, monthOrders: 0 });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [productStats, setProductStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      const [profilesRes, productsRes, ordersRes, commissionsRes, appsRes, todayOrdersRes, monthOrdersRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id, title, category", { count: "exact" }),
        supabase.from("orders").select("*, products:product_id(title)").order("created_at", { ascending: false }).limit(5),
        supabase.from("commissions").select("amount"),
        supabase.from("partner_applications").select("*").eq("status", "pending").order("created_at", { ascending: false }).limit(3),
        supabase.from("orders").select("amount").eq("status", "completed").gte("created_at", todayStart),
        supabase.from("orders").select("amount").eq("status", "completed").gte("created_at", monthStart),
      ]);

      const allCompletedOrders = await supabase.from("orders").select("amount").eq("status", "completed");
      const totalPayouts = (commissionsRes.data || []).reduce((s: number, c: any) => s + Number(c.amount), 0);
      const todaySales = (todayOrdersRes.data || []).reduce((s: number, o: any) => s + Number(o.amount), 0);
      const monthSales = (monthOrdersRes.data || []).reduce((s: number, o: any) => s + Number(o.amount), 0);
      const totalCompletedRevenue = (allCompletedOrders.data || []).reduce((s: number, o: any) => s + Number(o.amount), 0);

      const categories: Record<string, number> = {};
      (productsRes.data || []).forEach((p: any) => {
        categories[p.category] = (categories[p.category] || 0) + 1;
      });
      setProductStats(Object.entries(categories).map(([name, value]) => ({ name, value })));

      setStats({
        users: profilesRes.count || 0,
        products: productsRes.data?.length || 0,
        revenue: totalCompletedRevenue,
        payouts: totalPayouts,
      });
      setSalesStats({
        todaySales, monthSales,
        totalProfit: totalCompletedRevenue - totalPayouts,
        todayOrders: todayOrdersRes.data?.length || 0,
        monthOrders: monthOrdersRes.data?.length || 0,
      });
      setRecentOrders(ordersRes.data || []);
      setApplications(appsRes.data || []);
      setLoading(false);
    };
    fetchAll();
  }, []);

  const handleAppAction = async (app: any, action: "approved" | "rejected") => {
    await supabase.from("partner_applications").update({ status: action, reviewed_by: user?.id, reviewed_at: new Date().toISOString() }).eq("id", app.id);
    if (action === "approved") await supabase.from("user_roles").insert({ user_id: app.user_id, role: "moderator" });
    toast({ title: action === "approved" ? "Approved! ✅" : "Rejected" });
    setApplications(prev => prev.filter(a => a.id !== app.id));
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-500/10 text-green-600 border-green-500/20";
      case "pending": return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
      case "rejected": return "bg-destructive/10 text-destructive border-destructive/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <main className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin text-primary" size={40} /></main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="mb-6">
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1 text-sm">Platform overview & management</p>
          </div>
        </AnimatedSection>

        {/* Sales Stats Row */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6">
          <AnimatedSection delay={0}>
            <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <CalendarDays size={16} className="text-green-600" />
                <p className="text-xs text-muted-foreground font-medium">Today's Sales</p>
              </div>
              <p className="text-xl md:text-2xl font-display font-bold text-green-600">₹{salesStats.todaySales.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{salesStats.todayOrders} orders</p>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={80}>
            <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <CalendarRange size={16} className="text-blue-600" />
                <p className="text-xs text-muted-foreground font-medium">This Month</p>
              </div>
              <p className="text-xl md:text-2xl font-display font-bold text-blue-600">₹{salesStats.monthSales.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{salesStats.monthOrders} orders</p>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={160}>
            <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <IndianRupee size={16} className="text-yellow-600" />
                <p className="text-xs text-muted-foreground font-medium">Total Profit</p>
              </div>
              <p className="text-xl md:text-2xl font-display font-bold text-yellow-600">₹{salesStats.totalProfit.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground mt-1">Revenue - Payouts</p>
            </div>
          </AnimatedSection>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {[
            { icon: Users, label: "Total Users", value: stats.users.toLocaleString() },
            { icon: Package, label: "Products", value: String(stats.products) },
            { icon: TrendingUp, label: "Total Revenue", value: `₹${stats.revenue.toLocaleString()}` },
            { icon: Wallet, label: "Partner Payouts", value: `₹${stats.payouts.toLocaleString()}` },
          ].map((stat, i) => (
            <AnimatedSection key={i} delay={240 + i * 60}>
              <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] md:text-xs text-muted-foreground">{stat.label}</p>
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <stat.icon size={14} className="text-primary" />
                  </div>
                </div>
                <p className="text-lg md:text-xl font-display font-bold text-foreground">{stat.value}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>

        {/* Chart + Applications Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {productStats.length > 0 && (
            <AnimatedSection delay={500}>
              <div className="bg-card border border-border rounded-xl p-4 shadow-sm h-full">
                <h2 className="font-display font-semibold text-foreground mb-3 text-sm">Products by Category</h2>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={productStats} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={4} dataKey="value">
                      {productStats.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-2 justify-center mt-2">
                  {productStats.map((s, i) => (
                    <span key={i} className="flex items-center gap-1.5 text-[11px] text-muted-foreground capitalize">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />{s.name} ({s.value})
                    </span>
                  ))}
                </div>
              </div>
            </AnimatedSection>
          )}

          <AnimatedSection delay={580}>
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm h-full">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display font-semibold text-foreground flex items-center gap-2 text-sm"><FileText size={14} /> Partner Applications</h2>
                {applications.length > 0 && <span className="text-[10px] text-primary font-medium bg-primary/10 px-2 py-0.5 rounded-full">{applications.length} Pending</span>}
              </div>
              {applications.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">No pending applications</p>
              ) : (
                <div className="divide-y divide-border">
                  {applications.map(app => (
                    <div key={app.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">{app.full_name}</p>
                        <p className="text-xs text-muted-foreground">{app.email}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button size="sm" className="bg-primary text-primary-foreground hover:opacity-90 h-7 text-xs px-3" onClick={() => handleAppAction(app, "approved")}>
                          <CheckCircle size={12} className="mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10 h-7 text-xs px-2" onClick={() => handleAppAction(app, "rejected")}>
                          <XCircle size={12} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </AnimatedSection>
        </div>

        {/* Recent Orders */}
        <AnimatedSection delay={660}>
          <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
            <h2 className="font-display font-semibold text-foreground mb-3 text-sm">Recent Orders</h2>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No orders yet</p>
            ) : (
              <div className="divide-y divide-border">
                {recentOrders.map(o => (
                  <div key={o.id} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {(o.products?.title || "P")[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{o.products?.title || "Product"}</p>
                        <p className="text-[10px] text-muted-foreground">{new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`text-[9px] ${statusColor(o.status)}`}>{o.status}</Badge>
                      <span className="text-sm font-semibold text-foreground">₹{Number(o.amount).toLocaleString()}</span>
                    </div>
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

export default AdminDashboard;
