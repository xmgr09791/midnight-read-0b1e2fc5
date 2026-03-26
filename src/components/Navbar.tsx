import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";
import logo from "@/assets/logo.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "glass backdrop-blur-2xl shadow-lg shadow-background/50" : "glass"}`}>
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <img src={logo} alt="Skilzoo" className="w-8 h-8 rounded-lg object-cover" />
          <span className="font-display font-bold text-xl text-foreground">
            Skil<span className="text-gradient-gold">zoo</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors nav-link-animated">Home</Link>
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground transition-colors nav-link-animated">Products</Link>
          <Link to="/partner" className="text-sm text-muted-foreground hover:text-foreground transition-colors nav-link-animated">Partner Program</Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/partner/login">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                Partner Login
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                Login
              </Button>
            </Link>
            <Link to="/signup">
              <Button size="sm" className="bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold btn-press">
                Get Started
              </Button>
            </Link>
          </div>
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-foreground">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden border-t border-border bg-card px-6 overflow-hidden transition-all duration-300 ease-out ${isOpen ? "max-h-64 py-4" : "max-h-0 py-0"}`}>
        <div className="space-y-3">
          <Link to="/" className="block text-sm text-muted-foreground hover:text-foreground nav-link-animated" onClick={() => setIsOpen(false)}>Home</Link>
          <Link to="/products" className="block text-sm text-muted-foreground hover:text-foreground nav-link-animated" onClick={() => setIsOpen(false)}>Products</Link>
          <Link to="/partner" className="block text-sm text-muted-foreground hover:text-foreground nav-link-animated" onClick={() => setIsOpen(false)}>Partner Program</Link>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/partner/login" onClick={() => setIsOpen(false)}>
              <Button variant="ghost" size="sm">Partner Login</Button>
            </Link>
            <Link to="/login" onClick={() => setIsOpen(false)}>
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link to="/signup" onClick={() => setIsOpen(false)}>
              <Button size="sm" className="bg-gradient-gold text-primary-foreground btn-press">Get Started</Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
