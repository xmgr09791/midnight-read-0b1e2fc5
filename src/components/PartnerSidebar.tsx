import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Link2, BarChart3, Wallet, Settings, LogOut, ArrowLeft, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import logo from "@/assets/logo.png";

const partnerMenuItems = [
  { icon: LayoutDashboard, label: "Overview", path: "/partner/dashboard" },
  { icon: Link2, label: "Products & Links", path: "/partner/dashboard/products" },
  { icon: BarChart3, label: "Analytics", path: "/partner/dashboard/analytics" },
  { icon: Wallet, label: "Today Earnings", path: "/partner/dashboard/earnings" },
  { icon: Settings, label: "Settings", path: "/partner/dashboard/settings" },
];

const PartnerSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <>
      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <Link to="/partner/dashboard" className="flex items-center gap-2">
          <img src={logo} alt="Skilzoo" className="w-7 h-7 rounded-lg object-cover" />
          <span className="font-display font-bold text-foreground">Partner <span className="text-gradient-gold">Hub</span></span>
        </Link>
        <button onClick={() => setOpen(!open)} className="p-2 text-foreground">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && <div className="md:hidden fixed inset-0 bg-black/40 z-40" onClick={() => setOpen(false)} />}

      <aside className={`fixed md:static top-0 left-0 z-50 w-64 min-h-screen bg-card border-r border-border flex flex-col transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
        <div className="p-6 border-b border-border">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Skilzoo" className="w-8 h-8 rounded-lg object-cover" />
            <span className="font-display font-bold text-lg text-foreground">
              Partner <span className="text-gradient-gold">Hub</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {partnerMenuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-1">
          <Link to="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary w-full transition-colors">
            <ArrowLeft size={18} />
            User Dashboard
          </Link>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-secondary w-full transition-colors">
            <LogOut size={18} />
            Logout
          </button>
          <p className="text-[9px] text-muted-foreground/50 text-center mt-3 tracking-wide">
            by <a href="https://codexdr.com" target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-primary transition-colors">CODEXDR PVT LTD</a>
          </p>
        </div>
      </aside>
    </>
  );
};

export default PartnerSidebar;
