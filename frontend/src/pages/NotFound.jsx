import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { Home, Terminal } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-6 hero-backdrop">
      <Logo size="lg" />
      <h1 className="mt-8 text-6xl font-semibold tracking-tight font-mono text-primary">404</h1>
      <p className="mt-4 text-lg text-muted-foreground max-w-md">
        This route didn't compile. The page you're looking for doesn't exist.
      </p>
      <div className="mt-8 flex items-center gap-3">
        <Link to="/"><Button className="gap-2"><Home className="h-4 w-4" /> Go home</Button></Link>
        <Link to="/app"><Button variant="secondary" className="gap-2"><Terminal className="h-4 w-4" /> Open IDE</Button></Link>
      </div>
    </div>
  );
}
