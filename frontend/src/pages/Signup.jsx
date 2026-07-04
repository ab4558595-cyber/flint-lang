import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/context/AuthContext";
import { apiErrorMessage } from "@/lib/api";
import { AlertCircle, Loader2, ArrowRight, Check } from "lucide-react";

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await register(email.trim(), password);
      navigate("/app", { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err, "Could not create account"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex flex-col justify-between p-12 hero-backdrop border-r border-border">
        <Link to="/"><Logo size="lg" /></Link>
        <div className="max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight leading-tight">Start writing code in English.</h2>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            {["Free forever tier", "Secure sandboxed execution", "Save, share & export your programs"].map((t) => (
              <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> {t}</li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-muted-foreground font-mono">Join the makers who think in words.</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8"><Link to="/"><Logo size="lg" /></Link></div>
          <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
          <p className="mt-2 text-sm text-muted-foreground">It takes less than a minute.</p>

          <form onSubmit={submit} data-testid="signup-form" className="mt-8 space-y-4">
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
              <Input id="password" type="password" required data-testid="password-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete="new-password" />
            </div>
            <Button type="submit" className="w-full gap-2 h-11" disabled={loading} data-testid="auth-submit-button">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Create account <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:underline" data-testid="go-to-login-link">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
