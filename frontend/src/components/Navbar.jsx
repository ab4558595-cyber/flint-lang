import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Terminal, LogOut, User as UserIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-[rgba(11,15,20,0.72)] backdrop-blur">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" data-testid="nav-logo-link" className="flex items-center">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <Link to="/#features" data-testid="nav-features-link">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground">Features</Button>
          </Link>
          <Link to="/pricing" data-testid="nav-pricing-link">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground">Pricing</Button>
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button
                onClick={() => navigate("/app")}
                data-testid="nav-open-ide-button"
                className="gap-2"
              >
                <Terminal className="h-4 w-4" /> Open IDE
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary" size="icon" data-testid="nav-user-menu" className="rounded-full">
                    <UserIcon className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Signed in as</span>
                    <span className="truncate font-mono text-xs">{user.email}</span>
                    <Badge variant="outline" className="w-fit mt-1 capitalize">{user.plan} plan</Badge>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/account")} data-testid="nav-account-item">
                    <UserIcon className="h-4 w-4 mr-2" /> Account
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { logout(); navigate("/"); }} data-testid="nav-logout-item">
                    <LogOut className="h-4 w-4 mr-2" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link to="/login" data-testid="nav-login-link">
                <Button variant="ghost">Log in</Button>
              </Link>
              <Link to="/signup" data-testid="nav-signup-link">
                <Button>Get started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
