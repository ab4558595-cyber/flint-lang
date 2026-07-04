import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useAuth } from "@/context/AuthContext";
import { billingApi, apiErrorMessage } from "@/lib/api";
import { toast } from "sonner";
import { Check, Loader2, Sparkles, Zap } from "lucide-react";

const FREE_FEATURES = [
  "Write & run English programs",
  "Secure sandboxed execution",
  "View generated Python",
  "Save up to your history",
];
const PRO_FEATURES = [
  "Everything in Free",
  "Unlimited saved programs",
  "Public share links",
  "Priority interpreter runs",
  "Export programs to file",
];

const FAQ = [
  { q: "Is this a real charge?", a: "This is a demo billing experience. Subscribing instantly upgrades your plan in-app for demonstration purposes — no card is charged." },
  { q: "What language does Flint run?", a: "You write in plain English. Flint's AI interpreter (Claude Sonnet 4.5) translates it into Python and runs it in a secure sandbox." },
  { q: "Can I cancel anytime?", a: "Yes. You can switch back to the Free plan at any moment from this page or your account settings." },
];

export default function Pricing() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const plan = user?.plan || "free";

  const handleSubscribe = async () => {
    if (!user) {
      navigate("/login", { state: { from: "/pricing" } });
      return;
    }
    setBusy(true);
    try {
      await billingApi.subscribe();
      await refreshUser();
      toast.success("Welcome to Flint Pro!", { description: "Your plan is now active." });
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not update your plan"));
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    setBusy(true);
    try {
      await billingApi.cancel();
      await refreshUser();
      toast.success("Subscription cancelled", { description: "You're back on the Free plan." });
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not update your plan"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="hero-backdrop">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center max-w-2xl mx-auto">
            <Badge variant="outline" className="mb-4 border-primary/30 bg-primary/10 text-primary">Pricing</Badge>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">Simple, honest pricing</h1>
            <p className="mt-4 text-muted-foreground text-lg">Start free. Upgrade to Pro for a single dollar a month.</p>
            {user && (
              <div className="mt-4">
                <Badge data-testid="current-plan-badge" className="capitalize" variant="secondary">Current plan: {plan}</Badge>
              </div>
            )}
          </div>

          <div className="mt-12 grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Free */}
            <div data-testid="pricing-free-card" className="rounded-2xl border border-border bg-card p-8 flex flex-col">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Free</h3>
                {plan === "free" && <Badge variant="outline">Active</Badge>}
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-semibold">$0</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">Everything you need to get started.</p>
              <Separator className="my-6" />
              <ul className="space-y-3 flex-1">
                {FREE_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm"><Check className="h-4 w-4 text-primary mt-0.5 shrink-0" /> {f}</li>
                ))}
              </ul>
              <Button
                variant="secondary"
                className="mt-8 h-11"
                disabled={plan === "free" || busy}
                onClick={handleCancel}
                data-testid="cancel-subscription-button"
              >
                {plan === "free" ? "Your current plan" : busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Switch to Free"}
              </Button>
            </div>

            {/* Pro */}
            <div data-testid="pricing-pro-card" className="relative rounded-2xl border border-primary/40 bg-card p-8 flex flex-col shadow-[0_10px_40px_rgba(0,0,0,0.45)]">
              <div className="absolute -top-3 left-8">
                <Badge className="gap-1"><Sparkles className="h-3 w-3" /> Most popular</Badge>
              </div>
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold flex items-center gap-2"><Zap className="h-5 w-5 text-primary" /> Pro</h3>
                {plan === "pro" && <Badge variant="outline" className="border-primary/40 text-primary">Active</Badge>}
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-semibold">$1</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">For makers who ship every day.</p>
              <Separator className="my-6" />
              <ul className="space-y-3 flex-1">
                {PRO_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm"><Check className="h-4 w-4 text-primary mt-0.5 shrink-0" /> {f}</li>
                ))}
              </ul>
              {plan === "pro" ? (
                <Button variant="secondary" className="mt-8 h-11" disabled={busy} onClick={handleCancel} data-testid="cancel-subscription-button-pro">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Cancel Pro"}
                </Button>
              ) : (
                <Button className="mt-8 h-11 gap-2" disabled={busy} onClick={handleSubscribe} data-testid="subscribe-button">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Upgrade to Pro <Zap className="h-4 w-4" /></>}
                </Button>
              )}
            </div>
          </div>

          {/* FAQ */}
          <div className="mt-16 max-w-2xl mx-auto">
            <h2 className="text-2xl font-semibold tracking-tight text-center mb-6">Frequently asked</h2>
            <Accordion type="single" collapsible className="w-full">
              {FAQ.map((item, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
}
