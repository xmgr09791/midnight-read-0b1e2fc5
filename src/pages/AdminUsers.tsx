import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Shield, ShieldOff, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface UserWithRole {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  roles: string[];
  email?: string;
}

const AdminUsers = () => {
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const fetchUsers = async () => {
    setLoading(true);
    const { data: profiles, error: pErr } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (pErr) { toast({ title: "Error", description: pErr.message, variant: "destructive" }); setLoading(false); return; }
    const { data: allRoles } = await supabase.from("user_roles").select("*");
    const combined = (profiles || []).map(p => ({
      ...p,
      roles: (allRoles || []).filter(r => r.user_id === p.id).map(r => r.role),
    }));
    setUsers(combined);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleRole = async (userId: string, role: string, hasRole: boolean) => {
    if (hasRole) {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else toast({ title: `${role} role removed` });
    } else {
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else toast({ title: `${role} role added` });
    }
    fetchUsers();
  };

  const filtered = users.filter(u =>
    (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
    u.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="mb-6 md:mb-8">
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Users & Partners</h1>
            <p className="text-muted-foreground mt-1 text-sm">Manage all platform users ({users.length} total)</p>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={100}>
          <div className="relative w-full sm:w-72 mb-6">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search users..." className="pl-9 bg-secondary border-border input-glow" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </AnimatedSection>

        <AnimatedSection delay={200}>
          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={32} /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">No users found</div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block bg-card border border-border rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 text-xs text-muted-foreground font-medium">User</th>
                      <th className="text-left p-4 text-xs text-muted-foreground font-medium">Roles</th>
                      <th className="text-left p-4 text-xs text-muted-foreground font-medium">Joined</th>
                      <th className="text-right p-4 text-xs text-muted-foreground font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(u => {
                      const isAdmin = u.roles.includes("admin");
                      const isMod = u.roles.includes("moderator");
                      return (
                        <tr key={u.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                                {(u.full_name || "U").charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-foreground">{u.full_name || "No Name"}</p>
                                <p className="text-xs text-muted-foreground">{u.phone || u.id.slice(0, 8)}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-1.5 flex-wrap">
                              {u.roles.length === 0 && <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">User</span>}
                              {u.roles.map(r => (
                                <span key={r} className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                  r === "admin" ? "bg-destructive/10 text-destructive" :
                                  r === "moderator" ? "bg-primary/10 text-primary" :
                                  "bg-accent/10 text-accent"
                                }`}>{r}</span>
                              ))}
                            </div>
                          </td>
                          <td className="p-4 text-sm text-muted-foreground">
                            {new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => toggleRole(u.id, "moderator", isMod)}>
                                {isMod ? <ShieldOff size={14} className="mr-1 text-destructive" /> : <Shield size={14} className="mr-1 text-primary" />}
                                {isMod ? "Remove Mod" : "Make Mod"}
                              </Button>
                              <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => toggleRole(u.id, "admin", isAdmin)}>
                                {isAdmin ? <ShieldOff size={14} className="mr-1 text-destructive" /> : <Shield size={14} className="mr-1 text-accent" />}
                                {isAdmin ? "Remove Admin" : "Make Admin"}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden space-y-3">
                {filtered.map(u => {
                  const isAdmin = u.roles.includes("admin");
                  const isMod = u.roles.includes("moderator");
                  return (
                    <div key={u.id} className="bg-card border border-border rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                          {(u.full_name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{u.full_name || "No Name"}</p>
                          <p className="text-xs text-muted-foreground">{new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {u.roles.length === 0 && <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">User</span>}
                        {u.roles.map(r => (
                          <span key={r} className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            r === "admin" ? "bg-destructive/10 text-destructive" :
                            r === "moderator" ? "bg-primary/10 text-primary" :
                            "bg-accent/10 text-accent"
                          }`}>{r}</span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="flex-1 h-8 text-xs" onClick={() => toggleRole(u.id, "moderator", isMod)}>
                          {isMod ? "Remove Mod" : "Make Mod"}
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1 h-8 text-xs" onClick={() => toggleRole(u.id, "admin", isAdmin)}>
                          {isAdmin ? "Remove Admin" : "Make Admin"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </AnimatedSection>
      </main>
    </div>
  );
};

export default AdminUsers;
