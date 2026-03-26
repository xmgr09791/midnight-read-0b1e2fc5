import DashboardSidebar from "@/components/DashboardSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { ShoppingBag } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const UserOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchOrders = async () => {
      const { data } = await supabase
        .from("orders")
        .select("*, products(title)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setOrders(data || []);
      setLoading(false);
    };
    fetchOrders();
  }, [user]);

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="mb-6 md:mb-8">
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">My Orders</h1>
            <p className="text-muted-foreground mt-1 text-sm">Your purchase history</p>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={100}>
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-muted-foreground text-sm">Loading...</div>
            ) : orders.length === 0 ? (
              <div className="p-12 text-center">
                <ShoppingBag size={40} className="mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground">No orders yet</p>
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-4 text-xs text-muted-foreground font-medium">Order</th>
                        <th className="text-left p-4 text-xs text-muted-foreground font-medium">Product</th>
                        <th className="text-left p-4 text-xs text-muted-foreground font-medium">Date</th>
                        <th className="text-left p-4 text-xs text-muted-foreground font-medium">Amount</th>
                        <th className="text-left p-4 text-xs text-muted-foreground font-medium">Method</th>
                        <th className="text-left p-4 text-xs text-muted-foreground font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                          <td className="p-4 text-sm font-mono text-muted-foreground">{o.id.slice(0, 8)}</td>
                          <td className="p-4 text-sm font-medium text-foreground">{o.products?.title || "—"}</td>
                          <td className="p-4 text-sm text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
                          <td className="p-4 text-sm font-display font-semibold text-foreground">₹{o.amount}</td>
                          <td className="p-4 text-sm text-muted-foreground">{o.payment_method || "—"}</td>
                          <td className="p-4">
                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${o.status === "completed" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`}>
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="md:hidden divide-y divide-border">
                  {orders.map((o) => (
                    <div key={o.id} className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-foreground">{o.products?.title || "—"}</p>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${o.status === "completed" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`}>
                          {o.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{new Date(o.created_at).toLocaleDateString()}</span>
                        <span className="font-display font-semibold text-foreground text-sm">₹{o.amount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
};

export default UserOrders;
