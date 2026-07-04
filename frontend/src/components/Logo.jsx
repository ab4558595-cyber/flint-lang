import React from "react";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, showWord = true, size = "md" }) {
  const box = size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-9 w-9";
  const icon = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-5 w-5" : "h-4.5 w-4.5";
  const word = size === "lg" ? "text-xl" : "text-base";
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center rounded-xl bg-primary/15 border border-primary/30",
          box
        )}
      >
        <Flame className={cn("text-primary", icon)} style={{ width: 18, height: 18 }} />
      </div>
      {showWord && (
        <span className={cn("font-semibold tracking-tight text-foreground", word)}>
          Flint
        </span>
      )}
    </div>
  );
}
