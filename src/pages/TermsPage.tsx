import { ArrowLeft, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TermsPage() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-20 md:pb-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2">
            <FileText size={22} className="text-primary" />
            <h1 className="text-xl font-extrabold text-foreground">Terms & Conditions</h1>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Last updated: March 26, 2026</p>

        <div className="glass-card rounded-xl p-5 md:p-8 space-y-6 text-sm text-muted-foreground leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">1. Acceptance of Terms</h2>
            <p>By accessing or using BinTrade Pro ("Platform"), you agree to be bound by these Terms and Conditions. If you do not agree, you must not use the Platform. These terms apply to all users, including visitors, registered users, and traders.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">2. Eligibility</h2>
            <p>You must be at least 18 years of age (or the legal age in your jurisdiction) to use this Platform. By registering, you represent and warrant that you meet this age requirement and have the legal capacity to enter into a binding agreement.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">3. Account Registration</h2>
            <p>You agree to provide accurate, current, and complete information during registration. You are responsible for maintaining the confidentiality of your account credentials. Any activity under your account is your responsibility. Notify us immediately of unauthorized access.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">4. Trading Activities</h2>
            <p>Trading on the Platform involves financial risk. You acknowledge that:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Past performance does not guarantee future results.</li>
              <li>You may lose some or all of your invested capital.</li>
              <li>The Platform provides tools and does not offer financial advice.</li>
              <li>Demo trading uses virtual funds and does not represent real market conditions.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">5. Deposits & Withdrawals</h2>
            <p>All deposits and withdrawals are subject to verification and processing times. The Platform supports multiple payment methods including UPI, Bank Transfer, USDT (TRC20), and TRX. Withdrawal requests are processed within 24 hours and are subject to applicable TDS (Tax Deducted at Source) as per regulatory requirements.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">6. Fees & Charges</h2>
            <p>The Platform may apply fees on transactions including but not limited to TDS on withdrawals, conversion fees, and network fees for cryptocurrency transactions. All applicable fees will be displayed before confirmation of any transaction.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">7. Prohibited Activities</h2>
            <p>You agree not to:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Use the Platform for any illegal or unauthorized purpose.</li>
              <li>Manipulate or attempt to manipulate trading outcomes.</li>
              <li>Create multiple accounts or use false identities.</li>
              <li>Engage in money laundering or terrorist financing.</li>
              <li>Use automated bots or scripts without authorization.</li>
              <li>Reverse-engineer or attempt to hack the Platform.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">8. Intellectual Property</h2>
            <p>All content, design, logos, and software on the Platform are the property of BinTrade Pro and are protected by intellectual property laws. You may not copy, reproduce, or distribute any content without prior written consent.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">9. Limitation of Liability</h2>
            <p>The Platform is provided "as is" without warranties of any kind. We shall not be liable for any direct, indirect, incidental, consequential, or punitive damages arising from your use of the Platform, including but not limited to trading losses, data loss, or service interruptions.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">10. Account Suspension & Termination</h2>
            <p>We reserve the right to suspend or terminate your account at any time, with or without notice, for violations of these terms, suspicious activity, or regulatory compliance. Remaining balances will be handled per applicable regulations.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">11. Modifications</h2>
            <p>We reserve the right to modify these Terms at any time. Continued use of the Platform after modifications constitutes acceptance of the revised terms. Material changes will be notified via email or Platform notification.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">12. Governing Law</h2>
            <p>These Terms shall be governed by and construed in accordance with applicable laws. Any disputes shall be resolved through arbitration or the competent courts of the applicable jurisdiction.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">13. Contact</h2>
            <p>For questions regarding these Terms, please contact our support team via the Support page or email.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
