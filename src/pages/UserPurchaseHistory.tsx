import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AnimatedSection from "@/components/AnimatedSection";
import { Home, ShoppingBag, User, History, Package, Loader2, Clock, CheckCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import logo from "@/assets/logo.png";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const UserPurchaseHistory = () => {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (!user) return;
    const fetchPurchases = async () => {
      const { data } = await supabase
        .from("orders")
        .select("*, products:product_id(title)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setPurchases((data || []).map((o: any) => ({
        id: o.id,
        product_title: o.products?.title || "Product",
        amount: o.amount,
        payment_status: o.status || "completed",
        payment_method: o.payment_method || "N/A",
        purchased_at: o.created_at,
      })));
      setLoading(false);
    };
    fetchPurchases();
  }, [user]);

  const statusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-500/10 text-green-600 border-green-500/20";
      case "pending": return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
      case "failed": return "bg-destructive/10 text-destructive border-destructive/20";
      case "rejected": return "bg-destructive/10 text-destructive border-destructive/20";
      case "refunded": return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle size={14} className="text-green-600" />;
      case "pending": return <Clock size={14} className="text-yellow-600" />;
      case "rejected": return <XCircle size={14} className="text-destructive" />;
      default: return <Clock size={14} className="text-muted-foreground" />;
    }
  };

  const getFiltered = (tab: string) => {
    if (tab === "all") return purchases;
    return purchases.filter(p => p.payment_status === tab);
  };

  const pendingCount = purchases.filter(p => p.payment_status === "pending").length;
  const completedCount = purchases.filter(p => p.payment_status === "completed").length;
  const rejectedCount = purchases.filter(p => p.payment_status === "rejected").length;

  const renderList = (data: any[]) => (
    data.length === 0 ? (
      <div className="text-center py-12">
        <Package size={40} className="mx-auto text-muted-foreground/40 mb-3" />
        <p className="text-muted-foreground text-sm">No orders in this category</p>
      </div>
    ) : (
      <div className="space-y-3">
        {data.map((p, i) => (
          <AnimatedSection key={p.id} delay={i * 50}>
            <div className="bg-card border border-border rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                  {statusIcon(p.payment_status)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{p.product_title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(p.purchased_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    <span className="ml-2 capitalize text-muted-foreground/70">{p.payment_method}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Badge variant="outline" className={`text-[10px] ${statusColor(p.payment_status)}`}>
                  {p.payment_status}
                </Badge>
                <span className="text-sm font-bold text-foreground">₹{Number(p.amount).toLocaleString()}</span>
              </div>
            </div>
          </AnimatedSection>
        ))}
      </div>
    )
  );

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="sticky top-0 z-30 bg-card border-b border-border px-4 py-3">
        <div className="flex items-center gap-2 max-w-7xl mx-auto">
          <img src={logo} alt="Logo" className="w-8 h-8 rounded-lg" />
          <span className="font-display font-bold text-lg text-foreground">
            Skil<span className="text-accent">zoo</span>
          </span>
        </div>
      </div>

      <div className="px-4 py-4 max-w-7xl mx-auto">
        <AnimatedSection>
          <div className="mb-4">
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
              <History size={22} className="text-accent" /> My Orders
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">Track all your purchases</p>
          </div>
        </AnimatedSection>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        ) : purchases.length === 0 ? (
          <div className="text-center py-16">
            <Package size={48} className="mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-muted-foreground mb-2">No purchases yet</p>
            <Link to="/products" className="text-sm text-accent hover:underline">Browse Products</Link>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full mb-4 flex-wrap h-auto gap-1 p-1">
              <TabsTrigger value="all" className="text-xs flex-1">
                All ({purchases.length})
              </TabsTrigger>
              <TabsTrigger value="pending" className="text-xs flex-1 gap-1">
                🕐 Pending
                {pendingCount > 0 && <span className="bg-yellow-500/20 text-yellow-600 px-1.5 py-0.5 rounded-full text-[10px] font-bold">{pendingCount}</span>}
              </TabsTrigger>
              <TabsTrigger value="completed" className="text-xs flex-1 gap-1">
                ✅ Done
                {completedCount > 0 && <span className="bg-green-500/20 text-green-600 px-1.5 py-0.5 rounded-full text-[10px] font-bold">{completedCount}</span>}
              </TabsTrigger>
              <TabsTrigger value="rejected" className="text-xs flex-1 gap-1">
                ❌ Rejected
                {rejectedCount > 0 && <span className="bg-destructive/20 text-destructive px-1.5 py-0.5 rounded-full text-[10px] font-bold">{rejectedCount}</span>}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all">{renderList(getFiltered("all"))}</TabsContent>
            <TabsContent value="pending">{renderList(getFiltered("pending"))}</TabsContent>
            <TabsContent value="completed">{renderList(getFiltered("completed"))}</TabsContent>
            <TabsContent value="rejected">{renderList(getFiltered("rejected"))}</TabsContent>
          </Tabs>
        )}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border safe-area-bottom">
        <div className="flex items-center justify-around h-14 md:h-16 max-w-lg mx-auto">
          <Link to="/dashboard" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
            <Home size={20} />
            <span className="text-[10px] font-medium">Home</span>
          </Link>
          <Link to="/products" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
            <ShoppingBag size={20} />
            <span className="text-[10px] font-medium">Shop</span>
          </Link>
          <Link to="/dashboard/purchases" className="flex flex-col items-center gap-0.5 text-accent">
            <History size={20} />
            <span className="text-[10px] font-medium">Orders</span>
          </Link>
          <Link to="/dashboard/settings" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
            <User size={20} />
            <span className="text-[10px] font-medium">Account</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default UserPurchaseHistory;
