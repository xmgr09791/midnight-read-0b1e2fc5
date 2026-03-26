import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 md:px-6 py-24 md:py-32 max-w-4xl">
        <AnimatedSection>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground mb-8">Last updated: February 23, 2026</p>
        </AnimatedSection>

        <div className="prose prose-sm max-w-none space-y-6 text-muted-foreground">
          <AnimatedSection delay={50}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">1. Information We Collect</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Personal Information:</strong> Name, email address, phone number provided during registration.</li>
                <li><strong>Payment Information:</strong> Processed securely by Razorpay. We do not store your card details.</li>
                <li><strong>Usage Data:</strong> Pages visited, time spent, device information, IP address.</li>
                <li><strong>Cookies:</strong> Used for session management, analytics, and personalization.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={80}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">2. How We Use Your Information</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>To provide and maintain our services.</li>
                <li>To process payments and deliver purchased products.</li>
                <li>To communicate updates, offers, and support.</li>
                <li>To improve our platform and user experience.</li>
                <li>To prevent fraud and ensure security.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={110}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">3. Data Security</h2>
              <p>We implement industry-standard security measures including SSL encryption, secure payment processing through Razorpay, and regular security audits. Your payment data is never stored on our servers — it is handled entirely by Razorpay's PCI-DSS compliant infrastructure.</p>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={140}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">4. Third-Party Services</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Razorpay:</strong> Payment processing (<a href="https://razorpay.com/privacy/" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Razorpay Privacy Policy</a>)</li>
                <li><strong>Google Analytics:</strong> Website usage analytics</li>
                <li><strong>Google OAuth:</strong> Social login authentication</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={170}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">5. Your Rights</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Access, update, or delete your personal information.</li>
                <li>Opt out of marketing communications.</li>
                <li>Request data portability.</li>
                <li>Lodge a complaint with the relevant data protection authority.</li>
              </ul>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={200}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">6. Data Retention</h2>
              <p>We retain your personal data for as long as your account is active or as needed to provide services. Transaction records are kept for 7 years as required by Indian tax law.</p>
            </section>
          </AnimatedSection>

          <AnimatedSection delay={230}>
            <section className="bg-card border border-border rounded-xl p-5 md:p-6">
              <h2 className="font-display font-semibold text-foreground text-lg mb-3">7. Contact Us</h2>
              <p>For privacy-related inquiries, contact us at <a href="mailto:help@skilzoo.com" className="text-primary hover:underline">help@skilzoo.com</a></p>
            </section>
          </AnimatedSection>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;