import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import Card3D from "@/components/Card3D";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Wallet, TrendingUp, CheckCircle, Clock, Loader2, XCircle, IndianRupee, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const AdminCommissions = () => {
  const [commissions, setCommissions] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    const [commRes, payRes] = await Promise.all([
      supabase.from("commissions").select("*, profiles:partner_id(full_name, avatar_url), products:product_id(title, price)").order("created_at", { ascending: false }),
      supabase.from("payouts").select("*, profiles:partner_id(full_name, avatar_url)").order("created_at", { ascending: false }),
    ]);
    if (commRes.data) setCommissions(commRes.data);
    if (payRes.data) setPayouts(payRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const totalCommission = commissions.reduce((s, c) => s + Number(c.amount), 0);
  const paidOut = payouts.filter(p => p.status === "paid").reduce((s, p) => s + Number(p.amount), 0);
  const pendingPayouts = payouts.filter(p => p.status === "pending").reduce((s, p) => s + Number(p.amount), 0);
  const pendingCount = payouts.filter(p => p.status === "pending").length;
  const uniquePartners = new Set(commissions.map(c => c.partner_id)).size;
  const todayCommission = commissions
    .filter(c => new Date(c.created_at).toDateString() === new Date().toDateString())
    .reduce((s, c) => s + Number(c.amount), 0);

  const stats = [
    { icon: TrendingUp, label: "Total Commission", value: `₹${totalCommission.toLocaleString()}`, color: "text-primary" },
    { icon: IndianRupee, label: "Today's Commission", value: `₹${todayCommission.toLocaleString()}`, color: "text-accent" },
    { icon: Wallet, label: "Pending Payouts", value: `₹${pendingPayouts.toLocaleString()}`, color: "text-orange-500" },
    { icon: CheckCircle, label: "Paid Out", value: `₹${paidOut.toLocaleString()}`, color: "text-green-500" },
    { icon: Clock, label: "Pending Requests", value: String(pendingCount), color: "text-yellow-500" },
    { icon: Users, label: "Active Partners", value: String(uniquePartners), color: "text-blue-500" },
  ];

  const handlePayoutAction = async (id: string, action: "paid" | "rejected") => {
    setProcessingId(id);
    const updateData: any = { status: action };
    if (action === "paid") updateData.processed_at = new Date().toISOString();

    const { error } = await supabase.from("payouts").update(updateData).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: action === "paid" ? "Payout approved & marked as Paid! ✅" : "Payout request rejected ❌" });
      fetchData();
    }
    setProcessingId(null);
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const statusBadge = (status: string) => {
    const map: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      pending: { variant: "outline", label: "Pending" },
      paid: { variant: "default", label: "Paid" },
      rejected: { variant: "destructive", label: "Rejected" },
    };
    const s = map[status] || { variant: "secondary" as const, label: status };
    return <Badge variant={s.variant} className="text-[10px]">{s.label}</Badge>;
  };

  const pendingPayoutsList = payouts.filter(p => p.status === "pending");
  const processedPayoutsList = payouts.filter(p => p.status !== "pending");

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="mb-6 md:mb-8">
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Commission & Withdrawals</h1>
            <p className="text-muted-foreground mt-1 text-sm">Track commissions, approve or reject partner withdrawal requests</p>
          </div>
        </AnimatedSection>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 md:gap-4 mb-6 md:mb-8">
          {stats.map((s, i) => (
            <AnimatedSection key={i} delay={i * 80}>
              <Card3D>
                <div className="bg-card border border-border rounded-xl p-4 shine-effect">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                    <s.icon size={16} className={s.color} />
                  </div>
                  <p className="text-base md:text-lg font-display font-bold text-foreground">{s.value}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{s.label}</p>
                </div>
              </Card3D>
            </AnimatedSection>
          ))}
        </div>

        {/* Tabs */}
        <AnimatedSection delay={400}>
          <Tabs defaultValue="withdrawals" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="withdrawals" className="text-xs md:text-sm">
                Withdrawal Requests {pendingCount > 0 && <Badge variant="destructive" className="ml-1.5 text-[10px] px-1.5 py-0">{pendingCount}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="commissions" className="text-xs md:text-sm">Commission Log</TabsTrigger>
              <TabsTrigger value="history" className="text-xs md:text-sm">Payout History</TabsTrigger>
            </TabsList>

            {/* Withdrawal Requests */}
            <TabsContent value="withdrawals">
              <div className="bg-card border border-border rounded-xl p-4 md:p-6">
                <h2 className="font-display font-semibold text-foreground mb-4 text-sm md:text-base">Pending Withdrawal Requests</h2>
                {loading ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" size={32} /></div>
                ) : pendingPayoutsList.length === 0 ? (
                  <p className="text-center text-muted-foreground py-10 text-sm">No pending withdrawal requests</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Partner</TableHead>
                          <TableHead className="text-xs">Amount</TableHead>
                          <TableHead className="text-xs">Method</TableHead>
                          <TableHead className="text-xs">Requested</TableHead>
                          <TableHead className="text-xs text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingPayoutsList.map(w => (
                          <TableRow key={w.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {w.profiles?.avatar_url ? (
                                  <img src={w.profiles.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
                                ) : (
                                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                                    {(w.profiles?.full_name || "P")[0]}
                                  </div>
                                )}
                                <span className="text-sm font-medium text-foreground">{w.profiles?.full_name || "Partner"}</span>
                              </div>
                            </TableCell>
                            <TableCell className="font-display font-semibold text-foreground text-sm">₹{Number(w.amount).toLocaleString()}</TableCell>
                            <TableCell><Badge variant="secondary" className="text-[10px]">{w.method?.toUpperCase() || "N/A"}</Badge></TableCell>
                            <TableCell className="text-xs text-muted-foreground">{formatDate(w.created_at)}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700 text-white h-7 text-xs px-3"
                                  disabled={processingId === w.id}
                                  onClick={() => handlePayoutAction(w.id, "paid")}
                                >
                                  {processingId === w.id ? <Loader2 size={12} className="animate-spin" /> : <><CheckCircle size={12} className="mr-1" /> Approve</>}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="h-7 text-xs px-3"
                                  disabled={processingId === w.id}
                                  onClick={() => handlePayoutAction(w.id, "rejected")}
                                >
                                  <XCircle size={12} className="mr-1" /> Reject
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Commission Log */}
            <TabsContent value="commissions">
              <div className="bg-card border border-border rounded-xl p-4 md:p-6">
                <h2 className="font-display font-semibold text-foreground mb-4 text-sm md:text-base">All Commission Records</h2>
                {loading ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" size={32} /></div>
                ) : commissions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-10 text-sm">No commissions recorded yet</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Partner</TableHead>
                          <TableHead className="text-xs">Product</TableHead>
                          <TableHead className="text-xs">Sale Price</TableHead>
                          <TableHead className="text-xs">Commission (50%)</TableHead>
                          <TableHead className="text-xs">Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {commissions.map(c => (
                          <TableRow key={c.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {c.profiles?.avatar_url ? (
                                  <img src={c.profiles.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
                                ) : (
                                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                                    {(c.profiles?.full_name || "P")[0]}
                                  </div>
                                )}
                                <span className="text-sm font-medium text-foreground">{c.profiles?.full_name || "Partner"}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm text-foreground">{c.products?.title || "—"}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">₹{Number(c.products?.price || 0).toLocaleString()}</TableCell>
                            <TableCell className="font-display font-semibold text-accent text-sm">₹{Number(c.amount).toLocaleString()}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{formatDate(c.created_at)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Payout History */}
            <TabsContent value="history">
              <div className="bg-card border border-border rounded-xl p-4 md:p-6">
                <h2 className="font-display font-semibold text-foreground mb-4 text-sm md:text-base">Processed Payouts</h2>
                {loading ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" size={32} /></div>
                ) : processedPayoutsList.length === 0 ? (
                  <p className="text-center text-muted-foreground py-10 text-sm">No processed payouts yet</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Partner</TableHead>
                          <TableHead className="text-xs">Amount</TableHead>
                          <TableHead className="text-xs">Method</TableHead>
                          <TableHead className="text-xs">Status</TableHead>
                          <TableHead className="text-xs">Requested</TableHead>
                          <TableHead className="text-xs">Processed</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {processedPayoutsList.map(w => (
                          <TableRow key={w.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {w.profiles?.avatar_url ? (
                                  <img src={w.profiles.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
                                ) : (
                                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                                    {(w.profiles?.full_name || "P")[0]}
                                  </div>
                                )}
                                <span className="text-sm font-medium text-foreground">{w.profiles?.full_name || "Partner"}</span>
                              </div>
                            </TableCell>
                            <TableCell className="font-display font-semibold text-foreground text-sm">₹{Number(w.amount).toLocaleString()}</TableCell>
                            <TableCell><Badge variant="secondary" className="text-[10px]">{w.method?.toUpperCase() || "N/A"}</Badge></TableCell>
                            <TableCell>{statusBadge(w.status)}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{formatDate(w.created_at)}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{w.processed_at ? formatDate(w.processed_at) : "—"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </AnimatedSection>
      </main>
    </div>
  );
};

export default AdminCommissions;
