import {
  EducationSection,
  HeroSection,
  StatsStrip,
} from "@/components/sections";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SECTIONS } from "@/config/site";
import type { SectionId } from "@/types/portfolio";

type UpcomingSectionId = Exclude<SectionId, "home" | "education">;

const UPCOMING_PHASES: Record<
  UpcomingSectionId,
  { phase: string; summary: string }
> = {
  skills: {
    phase: "Phase 4",
    summary:
      "Copper PCB Circuit Hub with 45° diagonal copper traces, glowing vias, animated pulses, and 6 liquid-glass skill category cards.",
  },
  projects: {
    phase: "Phase 5",
    summary:
      "Interactive split-view Projects Deck with keyboard/swipe switching, 16:10 screenshot Lightbox zoom, and tech stack chips.",
  },
  achievements: {
    phase: "Phase 6",
    summary:
      "Tiered competition podium cards (Champion, Finalist, Semi-Finalist, Top Placings) with photo Lightbox and direct Project Deck links.",
  },
  certifications: {
    phase: "Phase 6",
    summary:
      "Category-filtered horizontal Certifications carousel with full-screen view-only credential modal.",
  },
  beyond: {
    phase: "Phase 7",
    summary:
      "60fps 3D curved continuous photo ribbon with hover-pause, drag/swipe, and expandable Spotlight viewer.",
  },
  contact: {
    phase: "Phase 8",
    summary:
      "Liquid-glass Contact Hub with one-click Copy Email, Zod-validated form, Resend API delivery, rate limiting, and media protection.",
  },
};

export default function HomePage() {
  const upcomingSections = SECTIONS.filter(
    (s): s is { id: UpcomingSectionId; label: string } =>
      s.id !== "home" && s.id !== "education"
  );

  return (
    <div className="space-y-20 sm:space-y-28">
      <section id="home" className="scroll-mt-24">
        <HeroSection />
        <StatsStrip />
      </section>

      <section id="education" className="scroll-mt-24">
        <EducationSection />
      </section>

      {upcomingSections.map((section, idx) => {
        const meta = UPCOMING_PHASES[section.id];
        return (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-24"
          >
            <MotionReveal>
              <LiquidCard className="p-6 sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <SectionHeading
                    index={String(idx + 3).padStart(2, "0")}
                    eyebrow={`${section.label} · ${meta.phase}`}
                    title={`${section.label} Section`}
                    description={meta.summary}
                  />
                  <span
                    className="shrink-0 rounded-full px-3 py-1 font-sans text-xs font-medium"
                    style={{
                      backgroundColor: "var(--cs-pill-bg)",
                      color: "var(--cs-pill-text)",
                    }}
                  >
                    Queued · {meta.phase}
                  </span>
                </div>
              </LiquidCard>
            </MotionReveal>
          </section>
        );
      })}
    </div>
  );
}
