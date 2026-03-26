import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";
import { Zap, Shield, Mail } from "lucide-react";

const ShippingPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 md:px-6 py-24 md:py-32 max-w-4xl">
        <AnimatedSection>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Shipping & Delivery Policy</h1>
          <p className="text-sm text-muted-foreground mb-8">Last updated: February 23, 2026</p>
        </AnimatedSection>

        <div className="prose prose-sm max-w-none space-y-6 text-muted-foreground">
          <AnimatedSection delay={50}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <div className="flex items-start gap-3 mb-3">
                <Zap size={20} className="text-accent flex-shrink-0 mt-0.5" />
                <h2 className="font-display font-semibold text-foreground text-lg">Instant Digital Delivery</h2>
              </div>
              <p>Skilzoo is a <strong>100% digital products platform</strong>. We do not ship any physical goods. All products are delivered digitally and available instantly after successful payment.</p>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={80}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">How Delivery Works</h2>
              <ol className="list-decimal pl-5 space-y-2">
                <li><strong>Complete Payment:</strong> Pay securely via Razorpay (UPI, Card, Net Banking, Wallet).</li>
                <li><strong>Instant Access:</strong> Product is immediately available in your dashboard under "My Courses" or "My Orders".</li>
                <li><strong>Email Confirmation:</strong> A purchase confirmation email is sent to your registered email.</li>
                <li><strong>Lifetime Access:</strong> Access your purchased content anytime from your account.</li>
              </ol>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={110}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <div className="flex items-start gap-3 mb-3">
                <Shield size={20} className="text-primary flex-shrink-0 mt-0.5" />
                <h2 className="font-display font-semibold text-foreground text-lg">Content Protection</h2>
              </div>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>All content is DRM protected and stream-only (no downloads unless specified).</li>
                <li>Screen recording and unauthorized sharing is prohibited.</li>
                <li>Access is linked to your account and cannot be transferred.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={140}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <div className="flex items-start gap-3 mb-3">
                <Mail size={20} className="text-primary flex-shrink-0 mt-0.5" />
                <h2 className="font-display font-semibold text-foreground text-lg">Delivery Issues?</h2>
              </div>
              <p>If you face any issues accessing your purchased content, contact us at <a href="mailto:help@skilzoo.com" className="text-primary hover:underline">help@skilzoo.com</a> with your Order ID and we'll resolve it within 24 hours.</p>
            </section>
          </AnimatedSection>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ShippingPolicy;