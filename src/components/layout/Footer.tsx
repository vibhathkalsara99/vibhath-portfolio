import { ReplayIntroButton } from "@/components/ui/ReplayIntroButton";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="relative z-10 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-t pt-6 font-mono text-xs text-muted"
        style={{ borderColor: "var(--cs-divider)" }}
      >
        <span>
          © {siteConfig.copyrightYear} {siteConfig.name}
        </span>
        <div className="flex items-center gap-3">
          <ReplayIntroButton />
          <span className="hidden sm:inline">COPPER SLATE · NEXT.JS</span>
        </div>
      </div>
    </footer>
  );
}
