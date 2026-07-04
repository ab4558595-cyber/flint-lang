import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Flame } from "lucide-react";

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <div className="h-11 w-11 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center animate-flint-pulse">
          <Flame className="h-5 w-5 text-primary" />
        </div>
        <p className="text-sm text-muted-foreground font-mono">Loading your workspace…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
