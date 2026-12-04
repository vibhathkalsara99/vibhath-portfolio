import Link from "next/link";
import { siteConfig } from "@/config/site";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 px-4 pt-4 pb-2 sm:px-6">
      <nav className="liquid-glass mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full px-4 py-2.5 sm:px-5">
        <Link
          href="/"
          className="relative z-10 flex min-w-0 items-center gap-2.5 text-foreground"
        >
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent animate-pulse"
          />
          <span className="font-heading truncate text-sm font-semibold tracking-[-0.02em] sm:text-base">
            {siteConfig.brand}
          </span>
        </Link>

        <div className="relative z-10 hidden items-center gap-6 text-xs font-medium text-muted md:flex">
          {siteConfig.navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}

