import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Menu, X, Zap, ChevronDown } from "lucide-react";
import { SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook } from "react-icons/si";

const PLATFORMS = [
  { slug: "instagram", label: "Instagram", Icon: SiInstagram, color: "text-pink-500" },
  { slug: "youtube", label: "YouTube", Icon: SiYoutube, color: "text-red-500" },
  { slug: "tiktok", label: "TikTok", Icon: SiTiktok, color: "text-slate-800" },
  { slug: "twitter", label: "X / Twitter", Icon: SiX, color: "text-slate-700" },
  { slug: "facebook", label: "Facebook", Icon: SiFacebook, color: "text-blue-600" },
];

export default function PublicNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-sm">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-bold text-gray-900 tracking-tight">GrowthPulse</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden sm:flex items-center gap-1">
          <Link href="/" className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-50 font-medium">
            Home
          </Link>

          {/* Services dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-50 font-medium">
              Services <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {servicesOpen && (
              <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-2xl border border-gray-100 shadow-lg py-2 z-50">
                {PLATFORMS.map(({ slug, label, Icon, color }) => (
                  <Link
                    key={slug}
                    href={`/services/${slug}`}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors"
                  >
                    <Icon className={`w-4 h-4 ${color}`} />
                    <span className="text-sm font-medium text-gray-700">{label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/free-trial" className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-50 font-medium">
            Free Trial
          </Link>
          <Link href="/track" className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-50 font-medium">
            Track Order
          </Link>
          <Link href="/reviews" className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-50 font-medium">
            Reviews
          </Link>
          <Link href="/support" className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-50 font-medium">
            Support
          </Link>
        </div>

        <div className="hidden sm:flex items-center gap-3">
          <Link href="/services/instagram" className="text-sm font-semibold text-white bg-primary hover:bg-primary/90 transition-colors px-5 py-2 rounded-full shadow-sm">
            Get Started
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          className="sm:hidden text-gray-500 hover:text-gray-900 p-1"
          onClick={() => setMenuOpen(!menuOpen)}
          data-testid="button-mobile-nav"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
          {[
            { href: "/", label: "Home" },
            { href: "/services/instagram", label: "Instagram" },
            { href: "/services/youtube", label: "YouTube" },
            { href: "/services/tiktok", label: "TikTok" },
            { href: "/services/twitter", label: "X / Twitter" },
            { href: "/services/facebook", label: "Facebook" },
            { href: "/free-trial", label: "Free Trial" },
            { href: "/track", label: "Track Order" },
            { href: "/support", label: "Support" },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 text-sm text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 font-medium"
            >
              {label}
            </Link>
          ))}
          <Link href="/services/instagram" onClick={() => setMenuOpen(false)}
            className="block mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-primary rounded-full text-center">
            Get Started
          </Link>
        </div>
      )}
    </nav>
  );
}
