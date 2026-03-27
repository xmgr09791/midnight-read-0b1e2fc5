import { Link } from 'react-router-dom';

interface FooterProps {
  siteName?: string;
}

export function Footer({ siteName = 'TradePro' }: FooterProps) {
  return (
    <footer className="w-full border-t border-border bg-card/80 py-4 px-4 md:px-6">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          © {new Date().getFullYear()} {siteName}. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          <Link to="/terms" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
            Terms & Conditions
          </Link>
          <Link to="/privacy" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
            Privacy Policy
          </Link>
          <Link to="/refund" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
            Refund Policy
          </Link>
          <Link to="/user-guide" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
            User Guide
          </Link>
          <Link to="/support" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
            Support
          </Link>
          <Link to="/about" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
            About Us
          </Link>
        </div>
      </div>
    </footer>
  );
}
