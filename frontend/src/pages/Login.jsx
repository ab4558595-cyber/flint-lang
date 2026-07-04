import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/context/AuthContext";
import { apiErrorMessage } from "@/lib/api";
import { AlertCircle, Loader2, ArrowRight, Terminal } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/app";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err, "Could not log in"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left brand pitch */}
      <div className="hidden lg:flex flex-col justify-between p-12 hero-backdrop border-r border-border">
        <Link to="/"><Logo size="lg" /></Link>
        <div className="max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight leading-tight">Welcome back to the console.</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">Pick up where you left off. Your saved programs and history are waiting.</p>
        </div>
        <p className="text-xs text-muted-foreground font-mono flex items-center gap-2"><Terminal className="h-3.5 w-3.5" /> flint interpreter · online</p>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8"><Link to="/"><Logo size="lg" /></Link></div>
          <h1 className="text-2xl font-semibold tracking-tight">Log in</h1>
          <p className="mt-2 text-sm text-muted-foreground">Enter your credentials to access your workspace.</p>

          <form onSubmit={submit} data-testid="login-form" className="mt-8 space-y-4">
            {error && (
              <Alert variant="destructive" data-testid="auth-error-alert" className="border-destructive/40">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required data-testid="email-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required data-testid="password-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
            </div>
            <Button type="submit" className="w-full gap-2 h-11" disabled={loading} data-testid="auth-submit-button">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Log in <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-border bg-secondary/40 p-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Demo account:</span> demo@flint.dev / flintdemo123
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            No account yet?{" "}
            <Link to="/signup" className="text-primary hover:underline" data-testid="go-to-signup-link">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
