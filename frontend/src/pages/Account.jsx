import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { billingApi, apiErrorMessage } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Zap, LogOut, Terminal, Mail, Calendar, CreditCard } from "lucide-react";

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

export default function Account() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const plan = user?.plan || "free";

  const doAction = async (fn, msg) => {
    setBusy(true);
    try {
      await fn();
      await refreshUser();
      toast.success(msg);
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not update your plan"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Account</h1>
        <p className="mt-2 text-muted-foreground">Manage your profile and subscription.</p>

        <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8" data-testid="account-profile-card">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-primary/12 border border-primary/25 flex items-center justify-center">
                <span className="text-lg font-semibold text-primary uppercase">{(user?.email || "?")[0]}</span>
              </div>
              <div>
                <p className="font-medium flex items-center gap-2" data-testid="account-email"><Mail className="h-4 w-4 text-muted-foreground" /> {user?.email}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1"><Calendar className="h-3.5 w-3.5" /> Member since {formatDate(user?.created_at)}</p>
              </div>
            </div>
            <Badge data-testid="account-plan-badge" className="capitalize" variant={plan === "pro" ? "default" : "secondary"}>
              {plan === "pro" && <Zap className="h-3 w-3 mr-1" />} {plan} plan
            </Badge>
          </div>

          <Separator className="my-6" />

          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="font-medium flex items-center gap-2"><CreditCard className="h-4 w-4 text-muted-foreground" /> Subscription</p>
              <p className="text-sm text-muted-foreground mt-1">
                {plan === "pro"
                  ? `Flint Pro · $1/month · active since ${formatDate(user?.pro_since)}`
                  : "You're on the Free plan."}
              </p>
            </div>
            {plan === "pro" ? (
              <Button variant="secondary" disabled={busy} onClick={() => doAction(billingApi.cancel, "Subscription cancelled")} data-testid="account-cancel-button">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Cancel Pro"}
              </Button>
            ) : (
              <Button className="gap-2" disabled={busy} onClick={() => doAction(billingApi.subscribe, "Welcome to Flint Pro!")} data-testid="account-upgrade-button">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Upgrade — $1/mo <Zap className="h-4 w-4" /></>}
              </Button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => navigate("/app")} className="gap-2"><Terminal className="h-4 w-4" /> Open IDE</Button>
          <Button variant="ghost" onClick={() => { logout(); navigate("/"); }} className="gap-2 text-muted-foreground" data-testid="account-logout-button"><LogOut className="h-4 w-4" /> Log out</Button>
        </div>
      </div>
    </div>
  );
}
