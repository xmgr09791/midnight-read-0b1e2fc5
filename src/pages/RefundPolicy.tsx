import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";
import { AlertTriangle, CheckCircle, XCircle, Clock, Mail } from "lucide-react";

const RefundPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 md:px-6 py-24 md:py-32 max-w-4xl">
        <AnimatedSection>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Refund & Cancellation Policy</h1>
          <p className="text-sm text-muted-foreground mb-8">Last updated: February 23, 2026</p>
        </AnimatedSection>

        <div className="prose prose-sm max-w-none space-y-6 text-muted-foreground">
          <AnimatedSection delay={50}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <div className="flex items-start gap-3 mb-3">
                <AlertTriangle size={20} className="text-accent mt-0.5 flex-shrink-0" />
                <h2 className="font-display font-semibold text-foreground text-lg">Important Notice</h2>
              </div>
              <p>Since we sell <strong>digital products</strong> (online courses, templates, e-books), all sales are generally <strong>non-refundable</strong> once the content has been accessed or downloaded. However, we offer refunds in specific cases outlined below.</p>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={80}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <div className="flex items-start gap-3 mb-3">
                <CheckCircle size={20} className="text-primary flex-shrink-0 mt-0.5" />
                <h2 className="font-display font-semibold text-foreground text-lg">Eligible for Refund</h2>
              </div>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Duplicate Payment:</strong> If you were charged twice for the same product.</li>
                <li><strong>Technical Issues:</strong> If the product is inaccessible due to a platform error that we cannot resolve within 48 hours.</li>
                <li><strong>Wrong Product:</strong> If you received a different product than what was ordered.</li>
                <li><strong>Within 24 Hours:</strong> If you request a refund within 24 hours of purchase AND have not accessed more than 10% of the content.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={110}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <div className="flex items-start gap-3 mb-3">
                <XCircle size={20} className="text-destructive flex-shrink-0 mt-0.5" />
                <h2 className="font-display font-semibold text-foreground text-lg">NOT Eligible for Refund</h2>
              </div>
              <ul className="list-disc pl-5 space-y-2">
                <li>Change of mind after accessing the content.</li>
                <li>Inability to complete a course due to personal reasons.</li>
                <li>Request made after 24 hours of purchase (unless technical issue).</li>
                <li>Products purchased during special sales or with discount coupons.</li>
                <li>Downloaded templates or e-books that have been accessed.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={140}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <div className="flex items-start gap-3 mb-3">
                <Clock size={20} className="text-accent flex-shrink-0 mt-0.5" />
                <h2 className="font-display font-semibold text-foreground text-lg">Refund Process</h2>
              </div>
              <ol className="list-decimal pl-5 space-y-2">
                <li>Email us at <a href="mailto:help@skilzoo.com" className="text-primary hover:underline">help@skilzoo.com</a> with your order ID and reason for refund.</li>
                <li>Our team will review your request within <strong>2-3 business days</strong>.</li>
                <li>If approved, the refund will be processed to your original payment method.</li>
                <li>Refund amount will reflect in your account within <strong>5-7 business days</strong> depending on your bank/payment provider.</li>
              </ol>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={170}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">Cancellation Policy</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>Orders can be cancelled within <strong>1 hour</strong> of purchase if content has not been accessed.</li>
                <li>To cancel, email us immediately at <a href="mailto:help@skilzoo.com" className="text-primary hover:underline">help@skilzoo.com</a>.</li>
                <li>Subscription-based products can be cancelled anytime; access continues until the billing period ends.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={200}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <div className="flex items-start gap-3 mb-3">
                <Mail size={20} className="text-primary flex-shrink-0 mt-0.5" />
                <h2 className="font-display font-semibold text-foreground text-lg">Contact for Refunds</h2>
              </div>
              <p>Email: <a href="mailto:help@skilzoo.com" className="text-primary hover:underline">help@skilzoo.com</a></p>
              <p className="mt-1">Please include your Order ID, registered email, and reason for the refund request.</p>
            </section>
          </AnimatedSection>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RefundPolicy;