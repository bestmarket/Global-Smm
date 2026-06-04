import { Link, useLocation } from "wouter";
import { Zap, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function PublicNav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 border-b border-white/5 bg-background/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold">GrowthPulse</span>
        </Link>

        <div className="hidden sm:flex items-center gap-1">
          <Link href="/" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-white/5">
            Home
          </Link>
          <Link href="/free-trial" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-white/5">
            Free Trial
          </Link>
          <Link href="/track" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-white/5">
            Track Order
          </Link>
          <Link href="/support" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-white/5">
            Support
          </Link>
          <div className="w-px h-4 bg-border mx-1" />
          <Link href="/services/instagram">
            <Button size="sm" className="h-7 text-xs">Get Started</Button>
          </Link>
        </div>

        <button
          className="sm:hidden text-muted-foreground hover:text-foreground"
          onClick={() => setMenuOpen(!menuOpen)}
          data-testid="button-mobile-nav"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="sm:hidden border-t border-border bg-card px-4 py-3 space-y-1">
          {[
            { href: "/", label: "Home" },
            { href: "/free-trial", label: "Free Trial" },
            { href: "/track", label: "Track Order" },
            { href: "/support", label: "Support" },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded-md hover:bg-white/5"
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
