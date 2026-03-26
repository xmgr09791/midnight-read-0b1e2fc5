import { ArrowLeft, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PrivacyPage() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-20 md:pb-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2">
            <Shield size={22} className="text-primary" />
            <h1 className="text-xl font-extrabold text-foreground">Privacy Policy</h1>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Last updated: March 26, 2026</p>

        <div className="glass-card rounded-xl p-5 md:p-8 space-y-6 text-sm text-muted-foreground leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">1. Introduction</h2>
            <p>BinTrade Pro ("we", "us", "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Platform.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">2. Information We Collect</h2>
            <p><strong className="text-foreground">Personal Information:</strong> Name, email address, phone number, and identity verification documents provided during registration.</p>
            <p><strong className="text-foreground">Financial Information:</strong> Payment details, wallet addresses, transaction history, and deposit/withdrawal records.</p>
            <p><strong className="text-foreground">Usage Data:</strong> IP address, browser type, device information, pages visited, trading activity, and session duration.</p>
            <p><strong className="text-foreground">Cookies:</strong> We use cookies and similar technologies to enhance user experience and analyze platform usage.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>To create and manage your account.</li>
              <li>To process deposits, withdrawals, and transactions.</li>
              <li>To verify your identity and prevent fraud.</li>
              <li>To provide customer support and respond to inquiries.</li>
              <li>To send important notices and platform updates.</li>
              <li>To comply with legal and regulatory requirements.</li>
              <li>To improve our Platform and user experience.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">4. Data Sharing & Disclosure</h2>
            <p>We do not sell your personal information. We may share your data with:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li><strong className="text-foreground">Service Providers:</strong> Payment processors, cloud hosting, and analytics services.</li>
              <li><strong className="text-foreground">Legal Authorities:</strong> When required by law, regulation, or legal process.</li>
              <li><strong className="text-foreground">Business Transfers:</strong> In connection with merger, acquisition, or sale of assets.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">5. Data Security</h2>
            <p>We implement industry-standard security measures including encryption (SSL/TLS), secure authentication, and regular security audits to protect your information. However, no method of electronic transmission or storage is 100% secure.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">6. Data Retention</h2>
            <p>We retain your personal data for as long as your account is active or as needed to provide services, comply with legal obligations, resolve disputes, and enforce agreements. You may request deletion of your data subject to legal retention requirements.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">7. Your Rights</h2>
            <p>Depending on your jurisdiction, you may have the right to:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Access your personal data.</li>
              <li>Correct inaccurate information.</li>
              <li>Request deletion of your data.</li>
              <li>Object to or restrict processing of your data.</li>
              <li>Data portability (receive your data in a structured format).</li>
              <li>Withdraw consent at any time.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">8. Third-Party Links</h2>
            <p>The Platform may contain links to third-party websites or services. We are not responsible for the privacy practices or content of these external sites. We encourage you to review their privacy policies.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">9. Children's Privacy</h2>
            <p>Our Platform is not intended for individuals under the age of 18. We do not knowingly collect personal information from minors. If we become aware of such collection, we will take steps to delete the information.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">10. Changes to This Policy</h2>
            <p>We may update this Privacy Policy periodically. Changes will be posted on this page with an updated revision date. Continued use of the Platform constitutes acceptance of the updated policy.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">11. Contact Us</h2>
            <p>If you have questions about this Privacy Policy or wish to exercise your rights, please contact us through our Support page or via email.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
