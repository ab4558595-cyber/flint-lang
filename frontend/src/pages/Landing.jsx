import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/CodeHighlight";
import { useAuth } from "@/context/AuthContext";
import {
  Wand2,
  ShieldCheck,
  Share2,
  Zap,
  Save,
  Terminal,
  ArrowRight,
  Check,
  Sparkles,
} from "lucide-react";

const FEATURES = [
  { icon: Wand2, title: "English is the syntax", desc: "Describe what you want in plain English. Flint's AI interpreter writes and runs the code for you." },
  { icon: ShieldCheck, title: "Sandboxed execution", desc: "Every program runs in an isolated sandbox with network and filesystem access disabled, plus hard timeouts." },
  { icon: Terminal, title: "Real output console", desc: "See exactly what your program prints, inspect the generated Python, and catch errors clearly." },
  { icon: Save, title: "Saved programs", desc: "Keep a history of everything you write. Reopen, rename, and re-run in a click." },
  { icon: Share2, title: "Share & export", desc: "Publish a program to a public link or export it to a file to share with anyone." },
  { icon: Zap, title: "Instant runs", desc: "From English to output in seconds — write, run, and see printed results right away." },
];

const DEMO_CODE = `nums = [12, 7, 22, 5, 18, 30, 9]
print("Average:", sum(nums) / len(nums))
print("Min:", min(nums), "| Max:", max(nums))`;

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <Navbar />

      {/* Hero */}
      <section className="relative hero-backdrop">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="outline" className="mb-5 gap-1.5 border-primary/30 bg-primary/10 text-primary">
                <Sparkles className="h-3.5 w-3.5" /> The English programming language
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05]">
                Write code in
                <span className="text-primary"> plain English.</span>
              </h1>
              <p className="mt-6 text-base md:text-lg text-muted-foreground leading-relaxed max-w-xl">
                Flint is the programming language where your source code is English.
                Describe the logic, hit run, and watch a secure AI interpreter turn it
                into working Python — with the results streamed straight to your console.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to={user ? "/app" : "/signup"} data-testid="hero-primary-cta">
                  <Button size="lg" className="gap-2 h-12 px-6 text-base">
                    {user ? "Open the IDE" : "Start building free"} <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/pricing" data-testid="hero-pricing-cta">
                  <Button size="lg" variant="secondary" className="h-12 px-6 text-base">
                    See pricing
                  </Button>
                </Link>
              </div>
              <div className="mt-6 flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-primary" /> No credit card</span>
                <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-primary" /> Pro at $1/mo</span>
              </div>
            </motion.div>

            {/* Demo teaser card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="relative"
            >
              <div className="rounded-xl border border-border bg-card shadow-[0_10px_40px_rgba(0,0,0,0.45)] overflow-hidden">
                <div className="flex items-center gap-2 px-4 h-10 border-b border-border bg-[#0b0f14]">
                  <span className="h-3 w-3 rounded-full bg-[#fb7185]/70" />
                  <span className="h-3 w-3 rounded-full bg-[#fbbf24]/70" />
                  <span className="h-3 w-3 rounded-full bg-[#34d399]/70" />
                  <span className="ml-2 text-xs font-mono text-muted-foreground">flint · average.flint</span>
                </div>
                <div className="p-4 editor-surface">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">English</p>
                  <p className="font-mono text-sm text-foreground/90 leading-relaxed">
                    Given the numbers 12, 7, 22, 5, 18, 30 and 9, print the average, the minimum and the maximum.
                  </p>
                </div>
                <div className="border-t border-border">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground px-4 pt-3">Generated Python</p>
                  <CodeBlock code={DEMO_CODE} className="px-1 py-2 max-h-40" />
                </div>
                <div className="border-t border-border console-surface px-4 py-3">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Output</p>
                  <pre className="font-mono text-[12.5px] text-foreground/90 leading-relaxed m-0">Average: 14.71
Min: 5 | Max: 30</pre>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">Everything you need to ship ideas fast</h2>
            <p className="mt-4 text-muted-foreground text-base md:text-lg">A polished IDE built around one radical idea: your intent is the program.</p>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="rounded-xl border border-border bg-card p-6 hover:border-primary/40 transition-colors"
              >
                <div className="h-10 w-10 rounded-lg bg-primary/12 border border-primary/25 flex items-center justify-center mb-4">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-medium text-lg">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing preview */}
      <section className="border-t border-border hero-backdrop">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="rounded-2xl border border-border bg-card p-8 lg:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">Go Pro for just <span className="text-primary">$1</span><span className="text-lg text-muted-foreground">/month</span></h2>
              <p className="mt-3 text-muted-foreground max-w-xl">Unlock the full Flint workspace. Start free, upgrade whenever you're ready.</p>
            </div>
            <Link to="/pricing" data-testid="pricing-preview-cta">
              <Button size="lg" className="gap-2 h-12 px-6">View plans <ArrowRight className="h-4 w-4" /></Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Terminal className="h-4 w-4" /> Flint — the English programming language
          </div>
          <p className="text-xs text-muted-foreground font-mono">Built for makers who think in words.</p>
        </div>
      </footer>
    </div>
  );
}
