import { ReplayIntroButton } from "@/components/ui/ReplayIntroButton";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="relative z-10 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div
        data-bg-clear="soft"
        className="flex flex-col items-center justify-between gap-4 border-t pt-7 text-center sm:flex-row sm:text-left"
        style={{ borderColor: "var(--cs-divider)" }}
      >
        {/* Matching Vibhath.Dev Brand Wordmark */}
        <a
          href="#home"
          className="font-heading text-lg font-semibold tracking-[-0.03em] text-foreground transition-opacity hover:opacity-85 sm:text-xl"
        >
          Vibhath<span className="copper-gradient-text">.Dev</span>
        </a>

        {/* Credit Line */}
        <p className="font-sans text-xs text-muted sm:text-[13px]">
          Designed &amp; built by{" "}
          <span className="font-medium text-foreground">{siteConfig.name}</span>{" "}
          · © {siteConfig.copyrightYear}
        </p>

        {/* Subtle Replay Intro Action */}
        <ReplayIntroButton />
      </div>
    </footer>
  );
}
