import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "./ui/button";
import { BrandMark } from "./brand";
const links = [
  { to: "/", label: "Home" },
  { to: "/about/", label: "About" },
  { to: "/apologetics/", label: "Apologetics" },
  { to: "/events/", label: "Events" },
  { to: "/nasrani/", label: "Nasrani Nicene Forum" },
  { to: "/community/", label: "Community" },
] as const;
function isActive(pathname: string, to: string) {
  return to === "/" ? pathname === "/" : pathname.startsWith(to);
}
// Header chrome from genai/src/components/site-shell.tsx. Hydrated as an
// island (client:load) for the mobile-menu toggle.
export function SiteHeader({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <a
            href="/"
            className="brand"
            aria-label="The Nicene Forum home"
            onClick={() => setOpen(false)}
          >
            <BrandMark />
            <div className="brand-name">
              The Nicene Forum
              <span className="brand-subtitle">Ancient faith. Contemporary questions.</span>
            </div>
          </a>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((link) => (
              <a
                key={link.to}
                href={link.to}
                aria-current={isActive(pathname, link.to) ? "page" : undefined}
              >
                {link.label}
              </a>
            ))}
            <Button asChild size="sm" className="nav-join">
              <a href="/contact/">
                Join the Forum <ArrowUpRight />
              </a>
            </Button>
          </nav>
          <Button
            variant="ghost"
            size="icon"
            className="mobile-menu-button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </header>
      {open && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          {links.map((link) => (
            <a key={link.to} href={link.to} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
          <a href="/contact/" onClick={() => setOpen(false)}>
            Join the Forum <ArrowUpRight size={14} />
          </a>
        </nav>
      )}
    </>
  );
}
