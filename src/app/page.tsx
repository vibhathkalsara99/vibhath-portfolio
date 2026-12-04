import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { activeTheme } from "@/config/theme";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <MotionReveal>
        <LiquidCard className="p-6 sm:p-10">
          <div className="space-y-5">
            <SectionHeading
              index="00"
              eyebrow={`${activeTheme.name} · Foundation Ready`}
              title="Portfolio architecture initialized."
              description="Theme tokens, dual Dark/Light mode switching, Refined typography (Manrope 600, Inter, IBM Plex Mono), and reusable liquid-glass primitives are configured and ready for your sections."
            />

            <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs">
              <span
                className="rounded-lg px-2.5 py-1"
                style={{
                  backgroundColor: "var(--cs-pill-bg)",
                  color: "var(--cs-pill-text)",
                }}
              >
                Theme: {activeTheme.name}
              </span>
              <span
                className="rounded-lg px-2.5 py-1"
                style={{
                  backgroundColor: "var(--cs-tag-bg)",
                  color: "var(--cs-tag-text)",
                }}
              >
                Headings: {activeTheme.typography.heading} ({activeTheme.typography.headingWeight})
              </span>
              <span
                className="rounded-lg px-2.5 py-1"
                style={{
                  backgroundColor: "var(--cs-tag-bg)",
                  color: "var(--cs-tag-text)",
                }}
              >
                Body: {activeTheme.typography.body}
              </span>
              <span
                className="rounded-lg px-2.5 py-1"
                style={{
                  backgroundColor: "var(--cs-tag-bg)",
                  color: "var(--cs-tag-text)",
                }}
              >
                Mono: {activeTheme.typography.mono}
              </span>
            </div>
          </div>
        </LiquidCard>
      </MotionReveal>
    </div>
  );
}
