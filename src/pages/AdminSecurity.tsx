import AdminSidebar from "@/components/AdminSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import Card3D from "@/components/Card3D";
import { Shield, Lock, Eye, AlertTriangle } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const securityItems = [
  { icon: Lock, title: "DRM Protection", desc: "Video content is DRM protected — no downloads allowed", enabled: true },
  { icon: Eye, title: "Screen Recording Block", desc: "Attempt to block screen recording on course pages", enabled: true },
  { icon: Shield, title: "Right-Click Disabled", desc: "Disable right-click on product content pages", enabled: true },
  { icon: AlertTriangle, title: "IP Rate Limiting", desc: "Limit login attempts to 5 per minute per IP", enabled: false },
];

const AdminSecurity = () => {
  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="mb-6 md:mb-8">
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Security</h1>
            <p className="text-muted-foreground mt-1 text-sm">Content protection & platform security settings</p>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {securityItems.map((item, i) => (
            <AnimatedSection key={i} delay={i * 100}>
              <Card3D>
                <div className="bg-gradient-card border border-border rounded-xl p-4 md:p-6 shine-effect">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 md:gap-4">
                      <div className="w-9 h-9 md:w-10 md:h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <item.icon size={18} className="text-primary" />
                      </div>
                      <div>
                        <h3 className="font-display font-semibold text-foreground text-sm">{item.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                      </div>
                    </div>
                    <Switch defaultChecked={item.enabled} />
                  </div>
                </div>
              </Card3D>
            </AnimatedSection>
          ))}
        </div>

        <AnimatedSection delay={500}>
          <div className="bg-gradient-card border border-border rounded-xl p-4 md:p-6 mt-4 md:mt-6">
            <h2 className="font-display font-semibold text-foreground mb-4 text-sm md:text-base">Activity Log</h2>
            <div className="space-y-3">
              {[
                { action: "Admin login from new IP", time: "2 hours ago", ip: "192.168.1.1" },
                { action: "Product 'Marketing Mastery' updated", time: "5 hours ago", ip: "192.168.1.1" },
                { action: "Partner application approved", time: "1 day ago", ip: "192.168.1.1" },
              ].map((log, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2 border-b border-border last:border-0">
                  <p className="text-sm text-foreground">{log.action}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{log.ip}</span>
                    <span>{log.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
};

export default AdminSecurity;
