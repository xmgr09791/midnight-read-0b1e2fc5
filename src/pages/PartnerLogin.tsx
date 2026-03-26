import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, ArrowRight, Users, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo.png";

const PartnerLogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);

    if (isSignup) {
      if (!name) { setLoading(false); return; }
      if (password.length < 8) {
        toast({ title: "Weak Password", description: "Password must be at least 8 characters", variant: "destructive" });
        setLoading(false);
        return;
      }
      const { error } = await signUp(email, password, name);
      if (error) {
        toast({ title: "Signup Failed", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Account Created! 🎉", description: "Now apply for partner program" });
        navigate("/dashboard/partner");
      }
    } else {
      const { error } = await signIn(email, password);
      if (error) {
        toast({ title: "Login Failed", description: error.message, variant: "destructive" });
      } else {
        navigate("/dashboard/partner");
      }
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    const { error } = await signInWithGoogle("/dashboard/partner");
    if (error) {
      toast({ title: "Google Login Failed", description: error.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden relative">
      <div className="absolute -top-32 -right-32 w-72 h-72 rounded-full bg-primary/10 blur-3xl animate-float" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-accent/8 blur-3xl animate-float" style={{ animationDelay: "3s" }} />

      <div className="px-5 pt-6 pb-2 flex items-center gap-2.5 relative z-10">
        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
          <img src={logo} alt="Logo" className="w-7 h-7 rounded-lg" />
        </div>
        <span className="font-display font-bold text-lg text-foreground tracking-tight">
          Skil<span className="text-accent">zoo</span>
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center px-5 pb-8 relative z-10">
        <div className="w-full max-w-sm mx-auto">
          <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-5 animate-fade-in">
            <Users size={12} />
            <span>Partner Program</span>
          </div>

          <h1 className="font-display text-3xl font-bold text-foreground mb-1 tracking-tight leading-tight animate-fade-in">
            {isSignup ? "Join as" : "Partner"}<br />{isSignup ? "Partner" : "Login"}
          </h1>
          <p className="text-sm text-muted-foreground mb-8 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            {isSignup ? "Create account & apply for partner program" : "Login to access your partner dashboard"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div className="animate-fade-in" style={{ animationDelay: "0.12s" }}>
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                  Full Name
                </label>
                <div className={`relative rounded-2xl transition-all duration-300 ${focused === "name" ? "ring-2 ring-primary/30 shadow-lg shadow-primary/5" : ""}`}>
                  <Input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onFocus={() => setFocused("name")}
                    onBlur={() => setFocused(null)}
                    placeholder="Your name"
                    className="bg-card border-border/60 rounded-2xl h-14 text-sm px-4 focus-visible:ring-0 focus-visible:ring-offset-0"
                    required
                  />
                </div>
              </div>
            )}

            <div className="animate-fade-in" style={{ animationDelay: "0.15s" }}>
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                Email Address
              </label>
              <div className={`relative rounded-2xl transition-all duration-300 ${focused === "email" ? "ring-2 ring-primary/30 shadow-lg shadow-primary/5" : ""}`}>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  placeholder="your@email.com"
                  className="bg-card border-border/60 rounded-2xl h-14 text-sm px-4 focus-visible:ring-0 focus-visible:ring-offset-0"
                  required
                />
              </div>
            </div>

            <div className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                Password
              </label>
              <div className={`relative rounded-2xl transition-all duration-300 ${focused === "password" ? "ring-2 ring-primary/30 shadow-lg shadow-primary/5" : ""}`}>
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  placeholder="••••••••"
                  className="bg-card border-border/60 rounded-2xl h-14 text-sm px-4 pr-12 focus-visible:ring-0 focus-visible:ring-offset-0"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="pt-2 animate-fade-in" style={{ animationDelay: "0.25s" }}>
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-14 rounded-2xl text-sm btn-press group relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  {isSignup ? "Create & Apply" : "Login as Partner"}
                  {!loading && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
                </span>
              </Button>
            </div>
          </form>

          <div className="flex items-center gap-3 my-6 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <div className="flex-1 h-px bg-border" />
            <span className="text-[11px] text-muted-foreground font-medium">OR</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <div className="animate-fade-in" style={{ animationDelay: "0.35s" }}>
            <button
              onClick={handleGoogleLogin}
              className="w-full h-14 rounded-2xl border border-border bg-card hover:bg-secondary/50 transition-all text-sm font-semibold text-foreground flex items-center justify-center gap-3 btn-press"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-8 animate-fade-in" style={{ animationDelay: "0.4s" }}>
            {isSignup ? (
              <>Already have an account?{" "}<button onClick={() => setIsSignup(false)} className="text-primary font-bold hover:underline">Login</button></>
            ) : (
              <>Don't have an account?{" "}<button onClick={() => setIsSignup(true)} className="text-primary font-bold hover:underline">Sign Up</button></>
            )}
          </p>

          <p className="text-center text-xs text-muted-foreground mt-3 animate-fade-in" style={{ animationDelay: "0.45s" }}>
            <Link to="/login" className="hover:text-foreground transition-colors">← Back to regular login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PartnerLogin;
