import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AnimatedSection from "@/components/AnimatedSection";
import { Search, Home, ShoppingBag, User, History, Flame } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.png";
import { supabase } from "@/integrations/supabase/client";

interface Product {
  id: string;
  title: string;
  price: number;
  sale_price: number | null;
  category: string;
  image_url: string | null;
}

const UserDashboard = () => {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase
        .from("products")
        .select("id, title, price, sale_price, category, image_url")
        .eq("status", "active")
        .order("created_at", { ascending: false });
      setProducts(data || []);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const filtered = products.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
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

      <div className="px-4 py-3 max-w-7xl mx-auto">
        <div className="relative max-w-xl">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for products"
            className="bg-card border border-border rounded-full pl-4 pr-12 h-11 text-sm"
          />
          <button className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-accent flex items-center justify-center">
            <Search size={18} className="text-accent-foreground" />
          </button>
        </div>
      </div>

      <div className="px-4 max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-xl overflow-hidden animate-pulse">
              <div className="aspect-square bg-secondary" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-secondary rounded w-3/4" />
                <div className="h-3 bg-secondary rounded w-1/2" />
              </div>
            </div>
          ))
        ) : (
          filtered.map((product, i) => (
            <AnimatedSection key={product.id} delay={i * 60}>
              <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col h-full">
                <div className="aspect-square bg-secondary flex items-center justify-center p-2 md:p-3">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.title} className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <div className="w-full h-full rounded-lg bg-muted flex items-center justify-center">
                      <ShoppingBag size={28} className="text-muted-foreground/40" />
                    </div>
                  )}
                </div>
                <div className="p-2.5 md:p-3 flex flex-col flex-1">
                  <h3 className="font-display font-bold text-xs md:text-sm text-foreground leading-tight line-clamp-2 mb-1">
                    {product.title}
                  </h3>
                  <div className="flex items-center gap-1 mb-2">
                    <Flame size={12} className="text-destructive" />
                    <span className="text-[10px] md:text-[11px] text-muted-foreground leading-tight">
                      {product.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-2 md:mb-3">
                    {product.sale_price && product.sale_price < product.price && (
                      <span className="text-[10px] md:text-xs text-muted-foreground line-through">
                        ₹{product.price.toLocaleString()}
                      </span>
                    )}
                    <span className="text-sm md:text-base font-bold text-accent">
                      ₹{(product.sale_price && product.sale_price < product.price ? product.sale_price : product.price).toLocaleString()}
                    </span>
                  </div>
                  <Link to={`/product/${product.id}`} className="w-full mt-auto">
                    <Button className="w-full bg-foreground text-background hover:bg-foreground/90 font-bold text-[10px] md:text-xs h-8 md:h-9 rounded-full">
                      ADD TO CART
                    </Button>
                  </Link>
                </div>
              </div>
            </AnimatedSection>
          ))
        )}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border safe-area-bottom">
        <div className="flex items-center justify-around h-14 md:h-16 max-w-lg mx-auto">
          <Link to="/dashboard" className="flex flex-col items-center gap-0.5 text-accent">
            <Home size={20} />
            <span className="text-[10px] font-medium">Home</span>
          </Link>
          <Link to="/products" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
            <ShoppingBag size={20} />
            <span className="text-[10px] font-medium">Shop</span>
          </Link>
          <Link to="/dashboard/purchases" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
            <History size={20} />
            <span className="text-[10px] font-medium">My Orders</span>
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

export default UserDashboard;
