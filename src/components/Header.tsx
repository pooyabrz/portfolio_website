"use client";
import { useLiving } from "./Living";
import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { profile } from "@/content/profile";
import { asset } from "@/lib/paths";
import { ThemeControls } from "./ThemeControls";
import { CommandPalette } from "./CommandPalette";

const nav = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Research", href: "/research" },
  { label: "Lab", href: "/lab" },
  { label: "Contact", href: "/contact" },
];
export function Header() {
  const { settings } = useLiving();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname().replace(/\/$/, "") || "/";
  useEffect(() => {
    setMenu(false);
  }, [pathname]);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 28);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    const old = document.body.style.overflow;
    if (menu) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, [menu]);
  useEffect(() => {
    if (!menu) return;
    const toggle = document.querySelector<HTMLButtonElement>(".mobile-menu-toggle")!;
    const panel = document.getElementById("mobile-site-navigation")!;
    const opening = requestAnimationFrame(() => panel.querySelector("a")?.focus({ preventScroll: true }));
    const wide = matchMedia("(min-width:901px)");
    const close = () => setMenu(false);
    function key(e: KeyboardEvent) {
      if (document.querySelector("dialog[open],.command-dialog") || e.defaultPrevented) return;
      if (e.key === "Escape") {
        close();
        toggle.focus();
      }
      if (e.key === "Tab") {
        const last = panel.querySelector<HTMLAnchorElement>(".mobile-nav-bottom a")!;
        if (e.shiftKey && document.activeElement === toggle) {
          e.preventDefault();
          last.focus();
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          toggle.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    wide.addEventListener("change", close);
    return () => {
      cancelAnimationFrame(opening);
      document.removeEventListener("keydown", key);
      wide.removeEventListener("change", close);
    };
  }, [menu]);
  return (
    <>
      <header className={`site-header ${scrolled ? "site-header--compact" : ""}`}>
        <div className="header-inner wrap">
          <Link prefetch={false} className="wordmark" href="/" aria-label="pb. POOYA / BARAZANDEH home">
            <strong>
              pb<span>.</span>
            </strong>
            <span className="wordmark-caption">POOYA / BARAZANDEH</span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map((l) => (
              <Link
                prefetch={false}
                key={l.href}
                aria-current={pathname === l.href || pathname.startsWith(l.href + "/") ? "page" : undefined}
                className={pathname === l.href || pathname.startsWith(l.href + "/") ? "is-active" : ""}
                href={l.href}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <CommandPalette />
            <button
              className="icon-control preferences"
              type="button"
              aria-label="Motion and viewing settings"
              title="Motion and viewing settings"
              onClick={settings}
            >
              <SlidersHorizontal size={18} />
            </button>
            <ThemeControls compact />
            <a
              className="language-shortcut"
              href={asset("classic/fa.html")}
              lang="fa"
              title="Persian portfolio edition"
            >
              فا
            </a>
            <Link prefetch={false} className="header-contact" href="/contact">
              LET'S TALK <ArrowUpRight size={16} />
            </Link>
            <button
              className="mobile-menu-toggle"
              type="button"
              aria-expanded={menu}
              aria-controls="mobile-site-navigation"
              aria-label={menu ? "Close menu" : "Open menu"}
              onClick={() => setMenu((v) => !v)}
            >
              {menu ? <X size={25} /> : <Menu size={25} />}
            </button>
          </div>
        </div>
      </header>
      <div
        id="mobile-site-navigation"
        className={`mobile-nav-panel ${menu ? "mobile-nav-panel--open" : ""}`}
        inert={!menu}
        aria-hidden={!menu}
      >
        <nav aria-label="Mobile navigation">
          {nav.map((l, i) => (
            <Link
              prefetch={false}
              key={l.href}
              tabIndex={menu ? 0 : -1}
              onClick={() => setMenu(false)}
              href={l.href}
            >
              <span>0{i + 1}</span>
              {l.label}
              <ArrowUpRight size={23} />
            </Link>
          ))}
        </nav>
        <div className="mobile-preferences">
          <span>CHANGE THE LOOK</span>
          <ThemeControls />
        </div>
        <div className="mobile-nav-bottom">
          <span>{profile.availability}</span>
          <a tabIndex={menu ? 0 : -1} href={`mailto:${profile.email}`}>
            EMAIL ME <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        <Link
          prefetch={false}
          href="/"
          aria-label="Home"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          Home
        </Link>
        <Link prefetch={false} href="/work" aria-current={pathname.startsWith("/work") ? "page" : undefined}>
          Work
        </Link>
        <Link prefetch={false} href="/lab" aria-current={pathname.startsWith("/lab") ? "page" : undefined}>
          Lab
        </Link>
        <Link prefetch={false} href="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>
          Contact
        </Link>
      </nav>
    </>
  );
}
