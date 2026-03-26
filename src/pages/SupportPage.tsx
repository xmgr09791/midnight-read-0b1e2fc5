import { ArrowLeft, MessageCircle, Mail, Phone, ExternalLink, HelpCircle, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SupportPageProps {
  telegramSupport?: string;
  whatsappSupport?: string;
  emailSupport?: string;
}

export default function SupportPage({ telegramSupport = 'https://t.me/support', whatsappSupport, emailSupport = 'support@glowtrade.com' }: SupportPageProps) {
  const navigate = useNavigate();

  const supportChannels = [
    {
      id: 'telegram',
      icon: MessageCircle,
      label: 'Telegram Support',
      description: 'Get instant help from our team',
      link: telegramSupport,
      color: 'text-[hsl(200,100%,50%)]',
      bg: 'bg-[hsl(200,100%,50%)]/10',
    },
    ...(whatsappSupport ? [{
      id: 'whatsapp',
      icon: Phone,
      label: 'WhatsApp Support',
      description: 'Chat with us on WhatsApp',
      link: whatsappSupport,
      color: 'text-trading-green',
      bg: 'bg-trading-green/10',
    }] : []),
    {
      id: 'email',
      icon: Mail,
      label: 'Email Support',
      description: 'Send us an email',
      link: `mailto:${emailSupport}`,
      color: 'text-trading-gold',
      bg: 'bg-trading-gold/10',
    },
  ];

  const faqs = [
    { q: 'How to deposit funds?', a: 'Go to Deposit page, select your method (UPI/USDT/TRX), enter amount and submit.' },
    { q: 'How long do withdrawals take?', a: 'Withdrawals are processed within 24 hours by our admin team.' },
    { q: 'What is the minimum trade amount?', a: 'You can trade with as low as $1.' },
    { q: 'How does demo trading work?', a: 'Demo account comes with $10,000 virtual funds. Switch between Demo/Live using the toggle in header.' },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-lg mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Help & Support</h1>
            <p className="text-xs text-muted-foreground">We're here to help 24/7</p>
          </div>
        </div>

        {/* Support channels */}
        <div className="space-y-2">
          {supportChannels.map(ch => (
            <a
              key={ch.id}
              href={ch.link}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card rounded-xl p-4 flex items-center gap-4 hover:bg-secondary/50 transition-all block"
            >
              <div className={`w-12 h-12 rounded-xl ${ch.bg} flex items-center justify-center`}>
                <ch.icon size={22} className={ch.color} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm text-foreground">{ch.label}</h3>
                <p className="text-[10px] text-muted-foreground">{ch.description}</p>
              </div>
              <ExternalLink size={16} className="text-muted-foreground" />
            </a>
          ))}
        </div>

        {/* FAQs */}
        <div className="space-y-2">
          <h2 className="font-bold text-sm text-foreground flex items-center gap-2">
            <HelpCircle size={16} className="text-primary" /> FAQ
          </h2>
          {faqs.map((faq, i) => (
            <details key={i} className="glass-card rounded-xl overflow-hidden group">
              <summary className="p-4 flex items-center justify-between cursor-pointer hover:bg-secondary/50 transition-all">
                <span className="text-xs font-semibold text-foreground">{faq.q}</span>
                <ChevronRight size={14} className="text-muted-foreground group-open:rotate-90 transition-transform" />
              </summary>
              <div className="px-4 pb-4 text-xs text-muted-foreground">{faq.a}</div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
