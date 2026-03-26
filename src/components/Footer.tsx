import { Link } from "react-router-dom";
import AnimatedSection from "@/components/AnimatedSection";
import logo from "@/assets/logo.png";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <AnimatedSection delay={0}>
            <div>
              <Link to="/" className="flex items-center gap-2 mb-4 group">
                <img src={logo} alt="Skilzoo" className="w-8 h-8 rounded-lg object-cover" />
                <span className="font-display font-bold text-xl text-foreground">
                  Skil<span className="text-gradient-gold">zoo</span>
                </span>
              </Link>
              <p className="text-sm text-muted-foreground">
                Premium digital products marketplace with secure content delivery.
              </p>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={100}>
            <div>
              <h4 className="font-display font-semibold text-foreground mb-4">Products</h4>
              <div className="space-y-2">
                <Link to="/products" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">All Courses</Link>
                <Link to="/products" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">Templates</Link>
                <Link to="/products" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">E-Books</Link>
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={200}>
            <div>
              <h4 className="font-display font-semibold text-foreground mb-4">Partner</h4>
              <div className="space-y-2">
                <Link to="/partner" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">Join Program</Link>
                <Link to="/partner" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">Commission Info</Link>
                <Link to="/partner" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">Resources</Link>
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={300}>
            <div>
              <h4 className="font-display font-semibold text-foreground mb-4">Legal & Support</h4>
              <div className="space-y-2">
                <Link to="/terms" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">Terms & Conditions</Link>
                <Link to="/privacy" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">Privacy Policy</Link>
                <Link to="/refund-policy" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">Refund Policy</Link>
                <Link to="/shipping-policy" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">Shipping & Delivery</Link>
                <Link to="/contact" className="block text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-200">Contact Us</Link>
              </div>
            </div>
          </AnimatedSection>
        </div>

        <div className="mt-8 pt-8 border-t border-border text-center space-y-1">
          <p className="text-sm text-muted-foreground">© 2026 Skilzoo. All rights reserved.</p>
          <p className="text-[10px] text-muted-foreground/60 font-medium tracking-wide">
            Developed by <a href="https://codexdr.com" target="_blank" rel="noopener noreferrer" className="text-primary/70 font-semibold hover:text-primary transition-colors">CODEXDR PVT LTD</a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
