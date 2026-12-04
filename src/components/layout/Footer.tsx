import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="relative z-10 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t pt-6 font-mono text-xs text-muted"
        style={{ borderColor: "var(--cs-divider)" }}
      >
        <span>
          © {siteConfig.copyrightYear} {siteConfig.name}
        </span>
        <span>COPPER SLATE · NEXT.JS</span>
      </div>
    </footer>
  );
}

