import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo.png";

const AdminOTP = () => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const sendOTP = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-admin-otp", {
        body: { user_id: user?.id },
      });
      if (error) throw error;
      setSent(true);
      toast({ title: "OTP भेज दिया गया", description: "अपना email check करें" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
    setLoading(false);
  };

  const verifyOTP = async () => {
    if (otp.length !== 6) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-admin-otp", {
        body: { user_id: user?.id, otp_code: otp },
      });
      if (error) throw error;
      if (data?.verified) {
        sessionStorage.setItem("admin_verified", "true");
        navigate("/admin");
      } else {
        toast({ title: "Invalid OTP", description: "गलत या expired OTP", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden relative">
      <div className="absolute -top-32 -right-32 w-72 h-72 rounded-full bg-accent/10 blur-3xl animate-float" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-primary/8 blur-3xl animate-float" style={{ animationDelay: "3s" }} />

      <div className="px-5 pt-6 pb-2 flex items-center gap-2.5 relative z-10">
        <div className="w-10 h-10 rounded-2xl bg-accent/10 flex items-center justify-center">
          <img src={logo} alt="Logo" className="w-7 h-7 rounded-lg" />
        </div>
        <span className="font-display font-bold text-lg text-foreground tracking-tight">
          Skil<span className="text-accent">zoo</span>
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center px-5 pb-8 relative z-10">
        <div className="w-full max-w-sm mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 bg-destructive/10 text-destructive rounded-full px-3 py-1 text-xs font-semibold mb-5 animate-fade-in">
            <ShieldCheck size={12} />
            <span>Admin Verification</span>
          </div>

          <h1 className="font-display text-3xl font-bold text-foreground mb-1 tracking-tight leading-tight animate-fade-in">
            Two-Factor<br />Authentication
          </h1>
          <p className="text-sm text-muted-foreground mb-8 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            {sent ? "Enter the 6-digit OTP sent to your email" : "Click below to receive your OTP code"}
          </p>

          {!sent ? (
            <div className="animate-fade-in" style={{ animationDelay: "0.15s" }}>
              <Button
                onClick={sendOTP}
                disabled={loading}
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-bold h-14 rounded-2xl text-sm btn-press"
              >
                {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
                Send OTP Code
              </Button>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in" style={{ animationDelay: "0.15s" }}>
              <div className="flex justify-center">
                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="w-12 h-14 text-lg rounded-xl border-border bg-card" />
                    <InputOTPSlot index={1} className="w-12 h-14 text-lg rounded-xl border-border bg-card" />
                    <InputOTPSlot index={2} className="w-12 h-14 text-lg rounded-xl border-border bg-card" />
                    <InputOTPSlot index={3} className="w-12 h-14 text-lg rounded-xl border-border bg-card" />
                    <InputOTPSlot index={4} className="w-12 h-14 text-lg rounded-xl border-border bg-card" />
                    <InputOTPSlot index={5} className="w-12 h-14 text-lg rounded-xl border-border bg-card" />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <Button
                onClick={verifyOTP}
                disabled={loading || otp.length !== 6}
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-bold h-14 rounded-2xl text-sm btn-press group"
              >
                {loading ? (
                  <Loader2 className="animate-spin mr-2" size={16} />
                ) : (
                  <span className="flex items-center gap-2">
                    Verify & Continue
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                )}
              </Button>

              <button
                onClick={sendOTP}
                disabled={loading}
                className="text-xs text-muted-foreground hover:text-accent transition-colors"
              >
                Resend OTP
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOTP;
