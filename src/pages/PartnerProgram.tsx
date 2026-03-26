import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle, Users, TrendingUp, Wallet } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import Card3D from "@/components/Card3D";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useCountUp } from "@/hooks/useCountUp";

const steps = [
  { step: "1", title: "Apply", desc: "Fill out a simple application with your details and promotion method" },
  { step: "2", title: "Get Approved", desc: "Admin reviews and approves your application within 24 hours" },
  { step: "3", title: "Generate Links", desc: "Get unique landing pages and affiliate links for any product" },
  { step: "4", title: "Earn 50%", desc: "Share your links and earn 50% commission on every sale" },
];

const StatCounter = ({ end, suffix, label, icon: Icon }: { end: number; suffix: string; label: string; icon: React.ElementType }) => {
  const { ref, isVisible } = useScrollAnimation(0.3);
  const count = useCountUp(end, 2000, 0, isVisible);

  return (
    <div ref={ref}>
      <Card3D>
        <div className="text-center p-6">
          <Icon size={32} className="text-primary mx-auto mb-3" />
          <p className="font-display text-3xl font-bold text-foreground">
            {isVisible ? `${count.toLocaleString()}${suffix}` : `0${suffix}`}
          </p>
          <p className="text-muted-foreground">{label}</p>
        </div>
      </Card3D>
    </div>
  );
};

const PartnerProgram = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto text-center">
          <AnimatedSection>
            <span className="inline-block px-4 py-1.5 rounded-full border border-gold/20 bg-secondary/50 text-sm text-muted-foreground mb-6">
              Partner Program
            </span>
          </AnimatedSection>
          <AnimatedSection delay={150}>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-6 max-w-3xl mx-auto">
              Earn <span className="text-gradient-gold">50% Commission</span> on Every Sale
            </h1>
          </AnimatedSection>
          <AnimatedSection delay={300}>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
              Join our partner network. Promote premium digital products and earn ₹1,000+ per sale with auto-generated landing pages.
            </p>
          </AnimatedSection>
          <AnimatedSection delay={450}>
            <Link to="/partner/login">
              <Button size="lg" className="bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold px-8 h-12 glow-gold btn-press">
                Apply Now <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
          </AnimatedSection>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-t border-border">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StatCounter end={500} suffix="+" label="Active Partners" icon={Users} />
            <StatCounter end={25} suffix="L+" label="Commission Paid" icon={TrendingUp} />
            <StatCounter end={50} suffix="%" label="Commission Rate" icon={Wallet} />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-6">
          <AnimatedSection>
            <h2 className="font-display text-3xl font-bold text-center mb-12">
              How It <span className="text-gradient-gold">Works</span>
            </h2>
          </AnimatedSection>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <AnimatedSection key={i} delay={i * 150} direction="left">
                <Card3D>
                  <div className="bg-gradient-card border border-border rounded-xl p-6 text-center relative shine-effect">
                    <div className="w-10 h-10 rounded-full bg-gradient-gold flex items-center justify-center mx-auto mb-4">
                      <span className="font-display font-bold text-primary-foreground">{s.step}</span>
                    </div>
                    <h3 className="font-display font-semibold text-foreground mb-2">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                </Card3D>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Commission Example */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-6 max-w-lg">
          <AnimatedSection>
            <Card3D>
              <div className="bg-gradient-card border border-gold/20 rounded-2xl p-8 animate-glow-pulse">
                <h3 className="font-display text-xl font-bold text-foreground text-center mb-6">Commission Example</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-border">
                    <span className="text-muted-foreground">Product Price</span>
                    <span className="font-display font-semibold text-foreground">₹2,000</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-border">
                    <span className="text-muted-foreground">Your Commission (50%)</span>
                    <span className="font-display font-semibold text-primary">₹1,000</span>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <span className="text-muted-foreground">Platform Earning</span>
                    <span className="font-display font-semibold text-foreground">₹1,000</span>
                  </div>
                </div>
                <div className="mt-6 p-4 rounded-lg bg-primary/10 flex items-center gap-2">
                  <CheckCircle size={16} className="text-primary flex-shrink-0" />
                  <span className="text-sm text-foreground">Auto-calculated & instant tracking</span>
                </div>
              </div>
            </Card3D>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PartnerProgram;
