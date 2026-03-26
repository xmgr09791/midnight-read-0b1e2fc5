import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, MessageSquare, Clock, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ContactUs = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      toast.success("Message sent! We'll respond within 24 hours.");
      setName(""); setEmail(""); setSubject(""); setMessage("");
      setSending(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 md:px-6 py-24 md:py-32 max-w-4xl">
        <AnimatedSection>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Contact Us</h1>
          <p className="text-sm text-muted-foreground mb-8">We'd love to hear from you. Get in touch!</p>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { icon: Mail, title: "Email Us", desc: "help@skilzoo.com", sub: "For general inquiries" },
            { icon: MessageSquare, title: "Support", desc: "support@skilzoo.com", sub: "For technical issues" },
            { icon: Clock, title: "Response Time", desc: "Within 24 hours", sub: "Mon - Sat, 10AM - 7PM IST" },
          ].map((item, i) => (
            <AnimatedSection key={i} delay={i * 80}>
              <div className="bg-card border border-border rounded-xl p-5 text-center">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <item.icon size={22} className="text-primary" />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-1">{item.title}</h3>
                <p className="text-sm text-primary font-medium">{item.desc}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.sub}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>

        <AnimatedSection delay={250}>
          <div className="bg-card border border-border rounded-xl p-5 md:p-8">
            <h2 className="font-display font-semibold text-foreground text-lg mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-foreground">Your Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" className="mt-1 bg-secondary border-border" required />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Email Address</Label>
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="john@example.com" className="mt-1 bg-secondary border-border" required />
                </div>
              </div>
              <div>
                <Label className="text-sm text-foreground">Subject</Label>
                <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="How can we help?" className="mt-1 bg-secondary border-border" required />
              </div>
              <div>
                <Label className="text-sm text-foreground">Message</Label>
                <Textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Type your message here..." rows={5} className="mt-1 bg-secondary border-border" required />
              </div>
              <Button type="submit" disabled={sending} className="bg-gradient-gold text-primary-foreground hover:opacity-90 font-semibold btn-press w-full sm:w-auto">
                <Send size={16} className="mr-2" /> {sending ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </div>
        </AnimatedSection>
      </main>
      <Footer />
    </div>
  );
};

export default ContactUs;