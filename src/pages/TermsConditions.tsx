import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";

const TermsConditions = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 md:px-6 py-24 md:py-32 max-w-4xl">
        <AnimatedSection>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Terms & Conditions</h1>
          <p className="text-sm text-muted-foreground mb-8">Last updated: February 23, 2026</p>
        </AnimatedSection>

        <div className="prose prose-sm max-w-none space-y-6 text-muted-foreground">
          <AnimatedSection delay={50}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">1. Introduction</h2>
              <p>Welcome to Skilzoo ("we," "our," or "us"). These Terms and Conditions govern your use of our website and services at skilzoo.com. By accessing or using our platform, you agree to be bound by these terms.</p>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={80}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">2. Account Registration</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>You must provide accurate and complete information during registration.</li>
                <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
                <li>You must be at least 18 years old or have parental consent to use our services.</li>
                <li>One person may only create one account. Duplicate accounts may be terminated.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={110}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">3. Digital Products & Licensing</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>All digital products (courses, templates, e-books) are licensed, not sold.</li>
                <li>You receive a personal, non-transferable license to access purchased content.</li>
                <li>Redistribution, resale, or sharing of content is strictly prohibited.</li>
                <li>We reserve the right to revoke access if terms are violated.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={140}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">4. Payments</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>All prices are listed in Indian Rupees (INR) and include applicable taxes.</li>
                <li>Payments are processed securely through Razorpay payment gateway.</li>
                <li>We accept UPI, Credit/Debit Cards, Net Banking, and Wallets.</li>
                <li>Payment confirmation is sent via email upon successful transaction.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={170}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">5. Partner Program</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Partners earn commission on referred sales through unique affiliate links.</li>
                <li>Commission rates are set by the platform and may change with prior notice.</li>
                <li>Fraudulent referrals or self-purchases for commission are prohibited.</li>
                <li>We reserve the right to suspend partner accounts for policy violations.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={200}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">6. Intellectual Property</h2>
              <p>All content on Skilzoo, including text, graphics, logos, and digital products, is protected by intellectual property laws. Unauthorized use, reproduction, or distribution is prohibited.</p>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={230}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">7. Limitation of Liability</h2>
              <p>Skilzoo shall not be liable for any indirect, incidental, or consequential damages arising from the use of our services. Our total liability is limited to the amount paid by you for the specific product or service.</p>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={260}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">8. Contact</h2>
              <p>For any questions regarding these terms, contact us at <a href="mailto:help@skilzoo.com" className="text-primary hover:underline">help@skilzoo.com</a></p>
            </section>
          </AnimatedSection>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TermsConditions;