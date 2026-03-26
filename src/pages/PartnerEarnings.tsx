import DashboardSidebar from "@/components/DashboardSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wallet, TrendingUp, Clock, CheckCircle, Loader2, IndianRupee } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const PartnerEarnings = () => {
  const { user } = useAuth();
  const [commissions, setCommissions] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState("upi");
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    const [commRes, payRes] = await Promise.all([
      supabase.from("commissions").select("*, products(title)").eq("partner_id", user.id).order("created_at", { ascending: false }),
      supabase.from("payouts").select("*").eq("partner_id", user.id).order("created_at", { ascending: false }),
    ]);
    setCommissions(commRes.data || []);
    setPayouts(payRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [user]);

  const totalEarned = commissions.reduce((s, c) => s + Number(c.amount || 0), 0);
  const paidOut = payouts.filter(p => p.status === "paid").reduce((s, p) => s + Number(p.amount || 0), 0);
  const pendingWithdrawals = payouts.filter(p => p.status === "pending").reduce((s, p) => s + Number(p.amount || 0), 0);
  const available = totalEarned - paidOut - pendingWithdrawals;

  const stats = [
    { icon: TrendingUp, label: "Total Earned", value: `₹${totalEarned.toLocaleString()}`, color: "text-primary" },
    { icon: CheckCircle, label: "Withdrawn", value: `₹${paidOut.toLocaleString()}`, color: "text-green-500" },
    { icon: Clock, label: "Pending", value: `₹${pendingWithdrawals.toLocaleString()}`, color: "text-orange-500" },
    { icon: IndianRupee, label: "Available", value: `₹${Math.max(0, available).toLocaleString()}`, color: "text-accent" },
  ];

  const handleWithdraw = async () => {
    const amt = Number(withdrawAmount);
    if (!amt || amt <= 0) { toast.error("Valid amount enter karein"); return; }
    if (amt > available) { toast.error("Available balance se zyada withdraw nahi kar sakte"); return; }
    if (!user) return;

    setSubmitting(true);
    const { error } = await supabase.from("payouts").insert({
      partner_id: user.id,
      amount: amt,
      method: withdrawMethod,
      status: "pending",
    });
    setSubmitting(false);

    if (error) {
      toast.error("Request failed: " + error.message);
    } else {
      toast.success("Withdrawal request submitted! Admin will review shortly.");
      setWithdrawOpen(false);
      setWithdrawAmount("");
      fetchData();
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const payoutStatusBadge = (status: string) => {
    const map: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      pending: { variant: "outline", label: "Pending" },
      paid: { variant: "default", label: "Paid" },
      rejected: { variant: "destructive", label: "Rejected" },
    };
    const s = map[status] || { variant: "secondary" as const, label: status };
    return <Badge variant={s.variant} className="text-[10px]">{s.label}</Badge>;
  };

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 md:mb-8">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Earnings</h1>
              <p className="text-muted-foreground mt-1 text-sm">Track your commissions & withdrawals</p>
            </div>
            {available > 0 && (
              <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-accent text-accent-foreground hover:opacity-90 font-semibold w-full sm:w-auto">
                    <Wallet size={16} className="mr-2" /> Withdraw ₹{Math.max(0, available).toLocaleString()}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="font-display">Withdrawal Request</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-2">
                    <div className="bg-secondary/50 rounded-lg p-3 text-center">
                      <p className="text-xs text-muted-foreground">Available Balance</p>
                      <p className="text-2xl font-display font-bold text-accent">₹{Math.max(0, available).toLocaleString()}</p>
                    </div>
                    <div>
                      <Label className="text-sm">Amount (₹)</Label>
                      <Input
                        type="number"
                        placeholder="Enter amount"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        className="mt-1 bg-secondary border-border"
                        max={available}
                        min={1}
                      />
                    </div>
                    <div>
                      <Label className="text-sm">Payout Method</Label>
                      <Select value={withdrawMethod} onValueChange={setWithdrawMethod}>
                        <SelectTrigger className="mt-1 bg-secondary border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="upi">UPI</SelectItem>
                          <SelectItem value="bank">Bank Transfer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter className="gap-2">
                    <DialogClose asChild>
                      <Button variant="outline" className="text-sm">Cancel</Button>
                    </DialogClose>
                    <Button
                      onClick={handleWithdraw}
                      disabled={submitting}
                      className="bg-accent text-accent-foreground hover:opacity-90 font-semibold text-sm"
                    >
                      {submitting ? <Loader2 size={14} className="animate-spin mr-1" /> : <Wallet size={14} className="mr-1" />}
                      Submit Request
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </AnimatedSection>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
          {stats.map((s, i) => (
            <AnimatedSection key={i} delay={i * 80}>
              <div className="bg-card border border-border rounded-xl p-4 md:p-5 shadow-sm">
                <div className="flex items-center justify-between mb-2 md:mb-3">
                  <p className="text-xs md:text-sm text-muted-foreground">{s.label}</p>
                  <div className="w-8 h-8 md:w-9 md:h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <s.icon size={16} className={s.color} />
                  </div>
                </div>
                <p className="text-xl md:text-2xl font-display font-bold text-foreground">{s.value}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>

        {/* Payout Requests */}
        {payouts.length > 0 && (
          <AnimatedSection delay={250}>
            <div className="bg-card border border-border rounded-xl p-4 md:p-6 shadow-sm mb-6 md:mb-8">
              <h2 className="font-display font-semibold text-foreground mb-4 text-sm md:text-base">Withdrawal History</h2>
              <div className="overflow-x-auto -mx-4 md:mx-0">
                <table className="w-full text-sm min-w-[450px]">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-3 md:px-2 text-muted-foreground font-medium text-xs">Amount</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs">Method</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs">Status</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs">Requested</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs">Processed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payouts.map((p) => (
                      <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                        <td className="py-3 px-3 md:px-2 text-foreground font-semibold">₹{Number(p.amount).toLocaleString()}</td>
                        <td className="py-3 px-2"><Badge variant="secondary" className="text-[10px]">{(p.method || "N/A").toUpperCase()}</Badge></td>
                        <td className="py-3 px-2">{payoutStatusBadge(p.status)}</td>
                        <td className="py-3 px-2 text-muted-foreground text-xs">{formatDate(p.created_at)}</td>
                        <td className="py-3 px-2 text-muted-foreground text-xs">{p.processed_at ? formatDate(p.processed_at) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </AnimatedSection>
        )}

        {/* Commission History */}
        <AnimatedSection delay={350}>
          <div className="bg-card border border-border rounded-xl p-4 md:p-6 shadow-sm">
            <h2 className="font-display font-semibold text-foreground mb-4 text-sm md:text-base">Commission History</h2>
            {loading ? (
              <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" size={28} /></div>
            ) : commissions.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No commissions yet</p>
            ) : (
              <div className="overflow-x-auto -mx-4 md:mx-0">
                <table className="w-full text-sm min-w-[400px]">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-3 md:px-2 text-muted-foreground font-medium text-xs">Product</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs">Date</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs">Amount</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commissions.map((c) => (
                      <tr key={c.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                        <td className="py-3 px-3 md:px-2 text-foreground font-medium">{c.products?.title || "—"}</td>
                        <td className="py-3 px-2 text-muted-foreground text-xs">{formatDate(c.created_at)}</td>
                        <td className="py-3 px-2 text-foreground font-semibold">₹{Number(c.amount).toLocaleString()}</td>
                        <td className="py-3 px-2">
                          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${c.status === "paid" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}>
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
};

export default PartnerEarnings;
