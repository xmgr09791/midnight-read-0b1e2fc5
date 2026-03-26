import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";
import FloatingParticles from "@/components/FloatingParticles";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background relative overflow-hidden">
      <FloatingParticles />
      <div className="relative z-10 text-center px-6">
        <div className="animate-slide-up">
          <h1 className="font-display text-8xl md:text-9xl font-bold text-gradient-gold mb-4" style={{ textShadow: "0 0 60px hsl(42 100% 50% / 0.3)" }}>
            404
          </h1>
        </div>
        <div className="animate-slide-up" style={{ animationDelay: "0.15s", animationFillMode: "both" }}>
          <p className="font-display text-xl md:text-2xl font-semibold text-foreground mb-2">Page Not Found</p>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        <div className="flex items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: "0.3s", animationFillMode: "both" }}>
          <Link to="/">
            <Button className="bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold btn-press glow-gold">
              <Home size={16} className="mr-2" /> Go Home
            </Button>
          </Link>
          <Button variant="outline" className="border-gold/30 text-foreground btn-press" onClick={() => window.history.back()}>
            <ArrowLeft size={16} className="mr-2" /> Go Back
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
