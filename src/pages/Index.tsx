import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Play, Users, TrendingUp, Star, ArrowRight, CheckCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import FloatingParticles from "@/components/FloatingParticles";
import AnimatedSection from "@/components/AnimatedSection";
import Card3D from "@/components/Card3D";
import heroBg from "@/assets/hero-bg.jpg";

const sampleProducts = [
  { id: "1", title: "Complete Digital Marketing Mastery", description: "Learn SEO, Social Media, Ads & Analytics from scratch to advanced level", price: 1999, originalPrice: 4999, type: "course" as const, rating: 4.8, students: 2340 },
  { id: "2", title: "Premium Website Templates Bundle", description: "50+ responsive templates for landing pages, portfolios & dashboards", price: 999, originalPrice: 2499, type: "template" as const, rating: 4.6, students: 1200 },
  { id: "3", title: "YouTube Growth Blueprint", description: "Step-by-step guide to grow your channel from 0 to 100K subscribers", price: 1499, originalPrice: 3999, type: "ebook" as const, rating: 4.9, students: 890 },
  { id: "4", title: "Full Stack Web Development Bootcamp", description: "React, Node.js, MongoDB — build 10 real world projects", price: 2999, originalPrice: 7999, type: "course" as const, rating: 4.7, students: 3100 },
];

const features = [
  { icon: Play, title: "Secure Video Access", desc: "Stream courses securely — no downloads, no unauthorized sharing" },
  { icon: Shield, title: "DRM Protected Content", desc: "Enterprise-grade security for all your digital products" },
  { icon: Users, title: "Partner Program", desc: "Earn 50% commission by promoting our products" },
  { icon: TrendingUp, title: "Auto Landing Pages", desc: "Generate unique affiliate landing pages in one click" },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBg} alt="" className="w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>
        <FloatingParticles />

        <div className="relative z-10 container mx-auto px-6 text-center pt-20">
          <AnimatedSection delay={0}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold/20 bg-secondary/50 mb-6">
              <Star size={14} className="text-primary fill-primary" />
              <span className="text-sm text-muted-foreground">Trusted by 10,000+ Students</span>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={150}>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold mb-6 max-w-4xl mx-auto leading-tight">
              Premium <span className="text-gradient-gold">Digital Products</span> That Transform Your Skills
            </h1>
          </AnimatedSection>

          <AnimatedSection delay={300}>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Access world-class courses, templates & resources. Become a partner and earn 50% commission on every sale.
            </p>
          </AnimatedSection>

          <AnimatedSection delay={450}>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/products">
                <Button size="lg" className="bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold text-base px-8 h-12 btn-press">
                  Explore Products <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
              <Link to="/partner">
                <Button size="lg" variant="outline" className="border-primary/30 text-foreground hover:bg-primary/10 font-semibold text-base px-8 h-12 btn-press">
                  Join as Partner <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={600}>
            <div className="flex items-center justify-center gap-8 mt-12 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-primary" />
                <span>Secure Content</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-primary" />
                <span>50% Commission</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-primary" />
                <span>Instant Access</span>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-6">
          <AnimatedSection>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-4">
              Why Choose <span className="text-gradient-gold">Skilzoo</span>?
            </h2>
            <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
              A complete platform for learning, earning, and growing
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <AnimatedSection key={i} delay={i * 100}>
                <Card3D>
                  <div className="bg-gradient-card border border-border rounded-xl p-6 hover:border-gold/30 transition-all duration-300 group shine-effect">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <f.icon size={24} className="text-primary" />
                    </div>
                    <h3 className="font-display font-semibold text-foreground mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground">{f.desc}</p>
                  </div>
                </Card3D>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-6">
          <AnimatedSection>
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="font-display text-3xl md:text-4xl font-bold mb-2">
                  Featured <span className="text-gradient-gold">Products</span>
                </h2>
                <p className="text-muted-foreground">Top rated courses and resources</p>
              </div>
              <Link to="/products">
                <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                  View All <ArrowRight size={16} className="ml-1" />
                </Button>
              </Link>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sampleProducts.map((product, i) => (
              <AnimatedSection key={product.id} delay={i * 100}>
                <Card3D>
                  <ProductCard {...product} />
                </Card3D>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Partner CTA */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-6">
          <AnimatedSection>
            <div className="relative rounded-2xl overflow-hidden border border-gold/20 animate-glow-pulse">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-primary/5" />
              <div className="relative p-8 md:p-16 text-center">
                <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
                  Earn <span className="text-gradient-gold">50% Commission</span> Per Sale
                </h2>
                <p className="text-muted-foreground max-w-xl mx-auto mb-8">
                  Join our Partner Program. Get your unique landing pages, share them, and earn ₹1000+ per sale automatically.
                </p>
                <Link to="/partner">
                  <Button size="lg" className="bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold px-8 h-12 btn-press">
                    Apply as Partner <ArrowRight size={18} className="ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
