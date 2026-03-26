import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import AnimatedSection from "@/components/AnimatedSection";
import Card3D from "@/components/Card3D";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const filters = ["All", "Course", "Template", "E-Book"];

const Products = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false });
      setProducts(data || []);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const filtered = products.filter((p) => {
    const matchType = activeFilter === "All" || p.category?.toLowerCase() === activeFilter.toLowerCase().replace("-", "");
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-28 md:pt-32 pb-6 md:pb-8 px-4 md:px-6">
        <div className="container mx-auto">
          <AnimatedSection>
            <h1 className="font-display text-2xl md:text-4xl font-bold text-center mb-2">
              All <span className="text-gradient-gold">Products</span>
            </h1>
            <p className="text-muted-foreground text-center text-sm md:text-base mb-6 md:mb-8">Premium courses, templates & resources</p>
          </AnimatedSection>

          <AnimatedSection delay={150}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 md:gap-4 mb-6 md:mb-8">
              <div className="flex gap-2 flex-wrap justify-center">
                {filters.map((f) => (
                  <Button
                    key={f}
                    size="sm"
                    variant={activeFilter === f ? "default" : "outline"}
                    className={`text-xs md:text-sm ${activeFilter === f ? "bg-gradient-gold text-primary-foreground btn-press" : "border-border text-muted-foreground btn-press"}`}
                    onClick={() => setActiveFilter(f)}
                  >
                    {f}
                  </Button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 bg-secondary border-border input-glow"
                />
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <section className="pb-12 md:pb-20 px-4 md:px-6">
        <div className="container mx-auto">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-card border border-border rounded-xl overflow-hidden animate-pulse h-60 md:h-80" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
              {filtered.map((product, i) => (
                <AnimatedSection key={product.id} delay={i * 80}>
                  <Card3D>
                    <ProductCard
                      id={product.id}
                      title={product.title}
                      description={product.description || product.short_description || ""}
                      price={product.sale_price || product.price}
                      originalPrice={product.sale_price ? product.price : product.price}
                      type={product.category as any || "course"}
                      rating={4.5}
                      students={0}
                    />
                  </Card3D>
                </AnimatedSection>
              ))}
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <div className="text-center py-16 md:py-20">
              <p className="text-muted-foreground text-base md:text-lg">No products found</p>
            </div>
          )}
        </div>
      </section>

      {/* Partner Login CTA Banner */}
      <section className="py-10 md:py-16 border-t border-border">
        <div className="container mx-auto px-4 md:px-6">
          <AnimatedSection>
            <div className="bg-gradient-card border border-border rounded-2xl p-6 md:p-10 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Users size={24} className="text-primary" />
              </div>
              <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-2">
                Become a <span className="text-gradient-gold">Partner</span>
              </h2>
              <p className="text-sm md:text-base text-muted-foreground mb-5 max-w-md mx-auto">
                Earn 50% commission on every sale. Share products and start earning today!
              </p>
              <Link to="/partner/login">
                <Button className="bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold px-6 md:px-8 h-11 md:h-12 btn-press">
                  <Users size={16} className="mr-2" /> Partner Login / Apply
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Products;
