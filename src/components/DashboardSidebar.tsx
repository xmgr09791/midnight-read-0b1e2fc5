import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, BookOpen, Users, Settings, LogOut, Star, Menu, X, History, Link2, BarChart3, Wallet, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import logo from "@/assets/logo.png";

const userMenuItems = [
  { icon: LayoutDashboard, label: "Home", path: "/dashboard" },
  { icon: BookOpen, label: "My Courses", path: "/dashboard/courses" },
  { icon: ShoppingBag, label: "Orders", path: "/dashboard/orders" },
  { icon: History, label: "Purchase History", path: "/dashboard/purchases" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

const partnerMenuItems = [
  { icon: LayoutDashboard, label: "Partner Dashboard", path: "/dashboard/partner/overview" },
  { icon: Link2, label: "Products & Links", path: "/dashboard/partner/products" },
  { icon: BarChart3, label: "Analytics", path: "/dashboard/partner/analytics" },
  { icon: Wallet, label: "Earnings", path: "/dashboard/partner/earnings" },
  { icon: Settings, label: "Partner Settings", path: "/dashboard/partner/settings" },
];

const DashboardSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, roles } = useAuth();
  const [open, setOpen] = useState(false);
  const isPartner = roles.includes("moderator");
  const isPartnerSection = location.pathname.startsWith("/dashboard/partner/");
  const [partnerOpen, setPartnerOpen] = useState(isPartnerSection);

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <>
      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2">
          <img src={logo} alt="Skilzoo" className="w-7 h-7 rounded-lg object-cover" />
          <span className="font-display font-bold text-foreground">Skil<span className="text-gradient-gold">zoo</span></span>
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
              Skil<span className="text-gradient-gold">zoo</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {userMenuItems.map((item) => {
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

          {/* Partner Program - Apply or Access */}
          {!isPartner ? (
            <Link
              to="/dashboard/partner"
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                location.pathname === "/dashboard/partner"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <Star size={18} />
              Partner Program
            </Link>
          ) : (
            <>
              <button
                onClick={() => setPartnerOpen(!partnerOpen)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors w-full ${
                  isPartnerSection
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <Star size={18} />
                <span className="flex-1 text-left">Partner Hub</span>
                {partnerOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {partnerOpen && (
                <div className="ml-4 space-y-0.5">
                  {partnerMenuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                          isActive
                            ? "bg-primary/10 text-primary font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                        }`}
                      >
                        <item.icon size={16} />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </nav>

        <div className="p-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-secondary w-full transition-colors"
          >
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

export default DashboardSidebar;
