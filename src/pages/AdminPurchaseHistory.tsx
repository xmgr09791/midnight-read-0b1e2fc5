import { useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { History, Loader2, Search, Download, CheckCircle, XCircle, Eye, Image, CreditCard, Banknote, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const AdminPurchaseHistory = () => {
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showScreenshot, setShowScreenshot] = useState(false);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("pending");
  const { toast } = useToast();

  const fetchPurchases = async () => {
    setLoading(true);
    const { data: ordersData, error } = await supabase
      .from("orders")
      .select("*, products:product_id(title, category, image_url)")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) console.error("Failed to fetch orders:", error);

    const orders = ordersData || [];
    const userIds = [...new Set(orders.map((p: any) => p.user_id).filter(Boolean))];
    let profilesMap: Record<string, any> = {};
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, phone")
        .in("id", userIds);
      (profiles || []).forEach((p: any) => { profilesMap[p.id] = p; });
    }

    setPurchases(orders.map((o: any) => ({
      ...o,
      product_title: o.products?.title || "Unknown Product",
      product_category: o.products?.category || "",
      product_image: o.products?.image_url || null,
      profile: profilesMap[o.user_id] || null,
    })));
    setLoading(false);
  };

  useEffect(() => { fetchPurchases(); }, []);

  const handleAction = async (orderId: string, action: "completed" | "rejected") => {
    setActionLoading(orderId);
    const { error } = await supabase
      .from("orders")
      .update({ status: action })
      .eq("id", orderId);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: action === "completed" ? "✅ Order Approved" : "❌ Order Rejected" });
      setPurchases(prev => prev.map(p => p.id === orderId ? { ...p, status: action } : p));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev: any) => ({ ...prev, status: action }));
      }
    }
    setActionLoading(null);
  };

  const getFilteredByTab = (tab: string) => {
    return purchases.filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        (p.product_title || "").toLowerCase().includes(q) ||
        (p.profile?.full_name || "").toLowerCase().includes(q) ||
        (p.payer_name || "").toLowerCase().includes(q) ||
        (p.transaction_id || "").toLowerCase().includes(q);
      if (tab === "all") return matchesSearch;
      return matchesSearch && p.status === tab;
    });
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-500/10 text-green-600 border-green-500/20";
      case "pending": return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
      case "rejected": return "bg-destructive/10 text-destructive border-destructive/20";
      case "failed": return "bg-destructive/10 text-destructive border-destructive/20";
      case "refunded": return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const paymentIcon = (method: string) => {
    if (method === "gateway") return <CreditCard size={14} className="text-primary" />;
    if (method === "manual") return <Banknote size={14} className="text-accent" />;
    return <CreditCard size={14} className="text-muted-foreground" />;
  };

  const exportCSV = () => {
    const data = getFilteredByTab(activeTab);
    const headers = ["User Name", "Payer Name", "Product", "Amount", "Payment Method", "Transaction ID", "Status", "Date"];
    const rows = data.map((p) => [
      p.profile?.full_name || "",
      p.payer_name || "",
      p.product_title || "",
      Number(p.amount),
      p.payment_method || "N/A",
      p.transaction_id || "",
      p.status || "",
      new Date(p.created_at).toLocaleDateString("en-IN"),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v: any) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `orders-${activeTab}-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const pendingCount = purchases.filter(p => p.status === "pending").length;
  const completedCount = purchases.filter(p => p.status === "completed").length;
  const rejectedCount = purchases.filter(p => p.status === "rejected").length;

  const renderTable = (data: any[]) => (
    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Buyer</TableHead>
              <TableHead className="text-xs">Product</TableHead>
              <TableHead className="text-xs">Amount</TableHead>
              <TableHead className="text-xs">Payment</TableHead>
              <TableHead className="text-xs">Txn ID</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="text-xs">Date</TableHead>
              <TableHead className="text-xs text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-12">
                  No orders found
                </TableCell>
              </TableRow>
            ) : (
              data.map((p) => (
                <TableRow key={p.id} className={p.status === "pending" ? "bg-yellow-500/5" : ""}>
                  <TableCell>
                    <div>
                      <p className="text-sm font-medium text-foreground">{p.profile?.full_name || p.payer_name || "—"}</p>
                      {p.payer_name && p.profile?.full_name && p.payer_name !== p.profile.full_name && (
                        <p className="text-[10px] text-muted-foreground">Payer: {p.payer_name}</p>
                      )}
                      <p className="text-[10px] text-muted-foreground">{p.user_id?.slice(0, 8)}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-foreground font-medium">{p.product_title}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{p.product_category}</p>
                  </TableCell>
                  <TableCell className="text-sm font-semibold text-foreground">₹{Number(p.amount).toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      {paymentIcon(p.payment_method)}
                      <span className="text-xs text-foreground capitalize">{p.payment_method || "N/A"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-mono text-muted-foreground">{p.transaction_id || "—"}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[10px] ${statusColor(p.status)}`}>
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(p.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="View Details"
                        onClick={() => { setSelectedOrder(p); setShowDetail(true); }}>
                        <Eye size={14} className="text-muted-foreground" />
                      </Button>
                      {p.screenshot_url && (
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="View Screenshot"
                          onClick={() => { setScreenshotUrl(p.screenshot_url); setShowScreenshot(true); }}>
                          <Image size={14} className="text-primary" />
                        </Button>
                      )}
                      {p.status === "pending" && (
                        <>
                          <Button size="sm" className="h-7 px-2 text-xs bg-green-600 hover:bg-green-700 text-white"
                            disabled={actionLoading === p.id} onClick={() => handleAction(p.id, "completed")}>
                            <CheckCircle size={12} className="mr-0.5" /> Accept
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10"
                            disabled={actionLoading === p.id} onClick={() => handleAction(p.id, "rejected")}>
                            <XCircle size={12} className="mr-0.5" /> Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <main className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin text-primary" size={40} /></main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8 overflow-auto">
        <AnimatedSection>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
                <History size={22} className="text-primary" /> Purchase History
              </h1>
              <p className="text-muted-foreground mt-1 text-sm">
                Manage all orders — {purchases.length} total
              </p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
              <div className="relative max-w-xs w-full">
                <Input value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, product, txn ID..." className="pl-9 h-9 text-sm" />
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              </div>
              <Button onClick={exportCSV} variant="outline" size="sm" className="h-9 gap-1.5 shrink-0">
                <Download size={14} /> Export
              </Button>
            </div>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={100}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full sm:w-auto mb-4 flex-wrap h-auto gap-1 p-1">
              <TabsTrigger value="pending" className="text-xs gap-1.5">
                🕐 Pending
                {pendingCount > 0 && <span className="bg-yellow-500/20 text-yellow-600 px-1.5 py-0.5 rounded-full text-[10px] font-bold">{pendingCount}</span>}
              </TabsTrigger>
              <TabsTrigger value="completed" className="text-xs gap-1.5">
                ✅ Completed
                {completedCount > 0 && <span className="bg-green-500/20 text-green-600 px-1.5 py-0.5 rounded-full text-[10px] font-bold">{completedCount}</span>}
              </TabsTrigger>
              <TabsTrigger value="rejected" className="text-xs gap-1.5">
                ❌ Rejected
                {rejectedCount > 0 && <span className="bg-destructive/20 text-destructive px-1.5 py-0.5 rounded-full text-[10px] font-bold">{rejectedCount}</span>}
              </TabsTrigger>
              <TabsTrigger value="all" className="text-xs">
                📋 All ({purchases.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending">{renderTable(getFilteredByTab("pending"))}</TabsContent>
            <TabsContent value="completed">{renderTable(getFilteredByTab("completed"))}</TabsContent>
            <TabsContent value="rejected">{renderTable(getFilteredByTab("rejected"))}</TabsContent>
            <TabsContent value="all">{renderTable(getFilteredByTab("all"))}</TabsContent>
          </Tabs>
        </AnimatedSection>

        {/* Order Detail Dialog */}
        <Dialog open={showDetail} onOpenChange={setShowDetail}>
          <DialogContent className="bg-card border-border max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display text-lg text-foreground">Order Details</DialogTitle>
            </DialogHeader>
            {selectedOrder && (
              <div className="space-y-4 mt-2">
                <div className="bg-secondary/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide font-medium">Buyer Information</p>
                  <p className="text-sm font-semibold text-foreground">{selectedOrder.profile?.full_name || "—"}</p>
                  {selectedOrder.profile?.phone && <p className="text-xs text-muted-foreground">📞 {selectedOrder.profile.phone}</p>}
                  <p className="text-xs text-muted-foreground font-mono mt-1">ID: {selectedOrder.user_id}</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide font-medium">Product</p>
                  <p className="text-sm font-semibold text-foreground">{selectedOrder.product_title}</p>
                  <p className="text-xs text-muted-foreground capitalize">{selectedOrder.product_category}</p>
                  <p className="text-lg font-bold text-primary mt-1">₹{Number(selectedOrder.amount).toLocaleString()}</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide font-medium">Payment Information</p>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Method:</span>
                      <span className="text-foreground font-medium capitalize flex items-center gap-1">
                        {paymentIcon(selectedOrder.payment_method)} {selectedOrder.payment_method || "N/A"}
                      </span>
                    </div>
                    {selectedOrder.payer_name && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Payer Name:</span>
                        <span className="text-foreground font-medium">{selectedOrder.payer_name}</span>
                      </div>
                    )}
                    {selectedOrder.transaction_id && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Txn ID / UTR:</span>
                        <span className="text-foreground font-mono text-xs">{selectedOrder.transaction_id}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge variant="outline" className={`text-[10px] ${statusColor(selectedOrder.status)}`}>{selectedOrder.status}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date:</span>
                      <span className="text-foreground text-xs">
                        {new Date(selectedOrder.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                </div>
                {selectedOrder.screenshot_url && (
                  <div className="bg-secondary/50 rounded-lg p-4">
                    <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide font-medium">Payment Screenshot</p>
                    <img src={selectedOrder.screenshot_url} alt="Payment proof"
                      className="w-full max-h-60 object-contain rounded-lg border border-border cursor-pointer"
                      onClick={() => { setScreenshotUrl(selectedOrder.screenshot_url); setShowScreenshot(true); }} />
                  </div>
                )}
                {selectedOrder.status === "pending" && (
                  <div className="flex gap-2 pt-2">
                    <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold"
                      disabled={actionLoading === selectedOrder.id} onClick={() => handleAction(selectedOrder.id, "completed")}>
                      <CheckCircle size={16} className="mr-2" /> Accept & Approve
                    </Button>
                    <Button variant="outline" className="flex-1 border-destructive text-destructive hover:bg-destructive/10"
                      disabled={actionLoading === selectedOrder.id} onClick={() => handleAction(selectedOrder.id, "rejected")}>
                      <XCircle size={16} className="mr-2" /> Reject
                    </Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={showScreenshot} onOpenChange={setShowScreenshot}>
          <DialogContent className="bg-card border-border max-w-2xl p-2">
            <img src={screenshotUrl} alt="Payment Screenshot" className="w-full h-auto rounded-lg" />
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default AdminPurchaseHistory;
