import DashboardSidebar from "@/components/DashboardSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink, Globe } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const PartnerProducts = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase
        .from("products")
        .select("id, title, price, image_url, short_description")
        .eq("status", "active");
      setProducts(data || []);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const getAffLink = (productId: string) =>
    `${window.location.origin}/p/${productId}?ref=${user?.id?.slice(0, 8)}`;

  const handleCopy = (productId: string) => {
    navigator.clipboard.writeText(getAffLink(productId));
    toast.success("Affiliate link copied!");
  };

  const handleGenerateLanding = (productId: string) => {
    const link = getAffLink(productId);
    navigator.clipboard.writeText(link);
    toast.success("Landing page generated! Link copied.", {
      description: "Share this link — it auto-shows your photo & product details.",
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="mb-6 md:mb-8">
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Products & Links</h1>
            <p className="text-muted-foreground mt-1 text-sm">Generate landing pages and manage your affiliate links</p>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={100}>
          <div className="space-y-4">
            {loading ? (
              <p className="text-muted-foreground text-sm">Loading...</p>
            ) : products.length === 0 ? (
              <p className="text-muted-foreground text-sm">No active products available.</p>
            ) : (
              products.map((p) => (
                <div key={p.id} className="bg-card border border-border rounded-xl p-4 md:p-5 shadow-sm">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Product image */}
                    {p.image_url && (
                      <img src={p.image_url} alt={p.title} className="w-full sm:w-24 h-20 sm:h-24 object-cover rounded-lg flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-foreground">{p.title}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{p.short_description || ""}</p>
                          <p className="text-xs text-primary font-medium mt-1">
                            Commission: ₹{Math.round(p.price * 0.5)}/sale (50%)
                          </p>
                        </div>
                        <p className="text-lg font-display font-bold text-foreground whitespace-nowrap">₹{Number(p.price).toLocaleString()}</p>
                      </div>

                      {/* Affiliate link */}
                      <div className="flex items-center gap-2 mt-3">
                        <code className="text-[10px] md:text-xs text-muted-foreground bg-secondary px-2 md:px-3 py-1.5 rounded-lg flex-1 truncate">
                          {getAffLink(p.id)}
                        </code>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground flex-shrink-0" onClick={() => handleCopy(p.id)}>
                          <Copy size={14} />
                        </Button>
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs" onClick={() => handleGenerateLanding(p.id)}>
                          <Globe size={14} className="mr-1.5" /> Generate Landing Page
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs" asChild>
                          <a href={getAffLink(p.id)} target="_blank" rel="noopener noreferrer">
                            <ExternalLink size={14} className="mr-1.5" /> Preview
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
};

export default PartnerProducts;
