import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, Users, Wallet, FileText, Shield, Settings, LogOut, Menu, X, History, Layout } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import logo from "@/assets/logo.png";

const adminMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
  { icon: Package, label: "Products", path: "/admin/products" },
  { icon: Users, label: "Users & Partners", path: "/admin/users" },
  { icon: Wallet, label: "Commissions", path: "/admin/commissions" },
  { icon: FileText, label: "Applications", path: "/admin/applications" },
  { icon: History, label: "Purchase History", path: "/admin/purchases" },
  { icon: Layout, label: "Landing Template", path: "/admin/landing-template" },
  { icon: Shield, label: "Security", path: "/admin/security" },
  { icon: Settings, label: "Settings", path: "/admin/settings" },
];

const AdminSidebar = () => {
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
        <Link to="/admin" className="flex items-center gap-2">
          <img src={logo} alt="Skilzoo" className="w-7 h-7 rounded-lg object-cover" />
          <span className="font-display font-bold text-foreground">Admin <span className="text-gradient-gold">Panel</span></span>
        </Link>
        <button onClick={() => setOpen(!open)} className="p-2 text-foreground">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Overlay */}
      {open && <div className="md:hidden fixed inset-0 bg-black/40 z-40" onClick={() => setOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed md:static top-0 left-0 z-50 w-64 min-h-screen bg-card border-r border-border flex flex-col transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
        <div className="p-6 border-b border-border">
          <Link to="/admin" className="flex items-center gap-2">
            <img src={logo} alt="Skilzoo" className="w-8 h-8 rounded-lg object-cover" />
            <span className="font-display font-bold text-lg text-foreground">
              Admin <span className="text-gradient-gold">Panel</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {adminMenuItems.map((item) => {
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

        <div className="p-4 border-t border-border">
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

export default AdminSidebar;
