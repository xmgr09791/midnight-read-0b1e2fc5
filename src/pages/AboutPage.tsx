import { ArrowLeft, Info, Globe, Shield, TrendingUp, Users, Mail, MessageCircle, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AboutPageProps {
  telegramSupport?: string;
  emailSupport?: string;
}

export default function AboutPage({ telegramSupport = 'https://t.me/support', emailSupport = 'support@tradepro.com' }: AboutPageProps) {
  const navigate = useNavigate();

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-20 md:pb-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2">
            <Info size={22} className="text-primary" />
            <h1 className="text-xl font-extrabold text-foreground">About Us</h1>
          </div>
        </div>

        {/* Hero */}
        <div className="glass-card rounded-xl p-6 md:p-8 text-center space-y-3">
          <h2 className="text-2xl md:text-3xl font-extrabold text-foreground">TradePro</h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto">
            A next-generation trading platform designed to make financial markets accessible to everyone. Trade crypto, forex, stocks, indices, commodities and more — all from one powerful interface.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { icon: <TrendingUp size={20} />, title: 'Real-Time Trading', desc: 'Live prices from global markets with instant trade execution.' },
            { icon: <Shield size={20} />, title: 'Secure & Reliable', desc: 'Bank-grade security with encrypted transactions and data protection.' },
            { icon: <Globe size={20} />, title: 'Global Markets', desc: 'Access 80+ assets across crypto, forex, stocks, commodities and more.' },
            { icon: <Users size={20} />, title: 'Growing Community', desc: 'Join thousands of active traders worldwide on our platform.' },
          ].map((f, i) => (
            <div key={i} className="glass-card rounded-xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">{f.icon}</div>
              <h3 className="text-sm font-bold text-foreground">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Mission */}
        <div className="glass-card rounded-xl p-5 md:p-6 space-y-3">
          <h2 className="text-base font-bold text-foreground">Our Mission</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We believe that everyone should have access to global financial markets. Our mission is to simplify trading by providing an intuitive, feature-rich platform with real-time data, transparent pricing, and exceptional support. Whether you're a beginner or an experienced trader, TradePro empowers you to make informed decisions.
          </p>
        </div>

        {/* Contact Us */}
        <div className="glass-card rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Mail size={18} className="text-primary" /> Contact Us
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Have questions, feedback, or need assistance? Our support team is available 24/7. Reach out through any of the channels below.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={`mailto:${emailSupport}`}
              className="flex items-center gap-3 p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-all"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Mail size={18} className="text-primary" />
              </div>
              <div>
                <div className="text-xs font-bold text-foreground">Email Support</div>
                <div className="text-[11px] text-muted-foreground">{emailSupport}</div>
              </div>
            </a>
            <a
              href={telegramSupport}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-all"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <MessageCircle size={18} className="text-primary" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-bold text-foreground">Telegram Support</div>
                <div className="text-[11px] text-muted-foreground">24/7 Live Chat</div>
              </div>
              <ExternalLink size={14} className="text-muted-foreground" />
            </a>
          </div>
        </div>

        {/* Legal links */}
        <div className="glass-card rounded-xl p-5 md:p-6 space-y-3">
          <h2 className="text-base font-bold text-foreground">Legal</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Terms & Conditions', path: '/terms' },
              { label: 'Privacy Policy', path: '/privacy' },
              { label: 'Refund Policy', path: '/refund' },
              { label: 'User Guide', path: '/guide' },
            ].map(l => (
              <button
                key={l.path}
                onClick={() => navigate(l.path)}
                className="px-4 py-2 rounded-lg bg-secondary text-xs font-bold text-muted-foreground hover:text-foreground transition-all"
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
