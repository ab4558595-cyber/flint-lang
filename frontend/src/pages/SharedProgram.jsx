import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/CodeHighlight";
import { sharedApi, apiErrorMessage } from "@/lib/api";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Loader2, ArrowRight, ChevronDown, Terminal, CheckCircle2, XCircle, Code2 } from "lucide-react";

export default function SharedProgram() {
  const { shareId } = useParams();
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await sharedApi.get(shareId);
        if (active) setProgram(data);
      } catch (e) {
        if (active) setError(apiErrorMessage(e, "This shared program could not be found"));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [shareId]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-[rgba(11,15,20,0.72)] backdrop-blur">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <Link to="/signup"><Button className="gap-2">Try Flint <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>
      </header>

      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading shared program…</p>
          </div>
        ) : error ? (
          <div className="text-center py-24">
            <h1 className="text-2xl font-semibold">Program not available</h1>
            <p className="mt-3 text-muted-foreground">{error}</p>
            <Link to="/"><Button className="mt-6">Go home</Button></Link>
          </div>
        ) : (
          <div data-testid="shared-program-view">
            <Badge variant="outline" className="mb-3 gap-1.5"><Terminal className="h-3.5 w-3.5" /> Shared Flint program</Badge>
            <h1 className="text-3xl font-semibold tracking-tight">{program.title}</h1>
            {program.owner_email && (
              <p className="mt-2 text-sm text-muted-foreground">by {program.owner_email}</p>
            )}

            <div className="mt-8 rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-3 border-b border-border">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">English source</p>
              </div>
              <div className="p-5 editor-surface">
                <p className="font-mono text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{program.english_source || "(empty)"}</p>
              </div>
            </div>

            {program.last_code ? (
              <Collapsible open={showCode} onOpenChange={setShowCode} className="mt-6">
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                  <CollapsibleTrigger asChild>
                    <button className="w-full flex items-center justify-between px-5 py-3 hover:bg-secondary/40 transition-colors" data-testid="shared-toggle-code">
                      <span className="text-sm font-medium flex items-center gap-2"><Code2 className="h-4 w-4 text-primary" /> Generated Python</span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${showCode ? "rotate-180" : ""}`} />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="border-t border-border editor-surface py-2 max-h-[360px] overflow-auto flint-scroll">
                      <CodeBlock code={program.last_code} />
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            ) : null}

            <div className="mt-6 rounded-xl border border-border overflow-hidden">
              <div className="px-5 py-3 border-b border-border flex items-center justify-between console-surface">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Output</p>
                {program.last_success === true && <span className="text-xs text-[#34d399] flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> success</span>}
                {program.last_success === false && <span className="text-xs text-[#fb7185] flex items-center gap-1"><XCircle className="h-3.5 w-3.5" /> error</span>}
              </div>
              <div className="p-5 console-surface">
                <pre className="font-mono text-[12.5px] leading-relaxed m-0 whitespace-pre-wrap text-foreground/90">{program.last_output || program.last_stderr || "(no output captured)"}</pre>
              </div>
            </div>

            <div className="mt-10 rounded-2xl border border-border bg-card p-8 text-center hero-backdrop">
              <h2 className="text-2xl font-semibold">Want to build your own?</h2>
              <p className="mt-2 text-muted-foreground">Write programs in plain English with Flint.</p>
              <Link to="/signup"><Button size="lg" className="mt-5 gap-2">Start free <ArrowRight className="h-4 w-4" /></Button></Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
