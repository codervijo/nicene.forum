import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "./brand";
const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/apologetics", label: "Apologetics" },
  { to: "/events", label: "Events" },
  { to: "/nasrani", label: "Nasrani Nicene Forum" },
  { to: "/community", label: "Community" },
] as const;
export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link
            to="/"
            className="brand"
            aria-label="The Nicene Forum home"
            onClick={() => setOpen(false)}
          >
            <BrandMark />
            <div className="brand-name">
              The Nicene Forum
              <span className="brand-subtitle">Ancient faith. Contemporary questions.</span>
            </div>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((link) => (
              <Link key={link.to} to={link.to} activeOptions={{ exact: link.to === "/" }}>
                {link.label}
              </Link>
            ))}
            <Button asChild size="sm" className="nav-join">
              <Link to="/contact">
                Join the Forum <ArrowUpRight />
              </Link>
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
            <Link key={link.to} to={link.to} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link to="/contact" onClick={() => setOpen(false)}>
            Join the Forum <ArrowUpRight size={14} />
          </Link>
        </nav>
      )}
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-main">
            <div>
              <Link to="/" className="brand">
                <BrandMark />
                <div className="brand-name">
                  The Nicene Forum
                  <span className="brand-subtitle">Ancient faith. Contemporary questions.</span>
                </div>
              </Link>
              <p className="footer-description">
                An independent Christian apologetics initiative. Rooted in the historic faith. In
                conversation with the world.
              </p>
            </div>
            <nav className="footer-links" aria-label="Footer navigation">
              <div>
                <Link to="/about">About the Forum</Link>
                <Link to="/apologetics">Apologetics</Link>
                <Link to="/nasrani">Our Indian heritage</Link>
              </div>
              <div>
                <Link to="/events">Events & discussions</Link>
                <Link to="/community">Community</Link>
                <Link to="/contact">Contact & join</Link>
              </div>
            </nav>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getUTCFullYear()} The Nicene Forum. All rights reserved.</span>
            <span>Independent. Interdenominational. Open to honest inquiry.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
