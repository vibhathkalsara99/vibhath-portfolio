"use client";

import * as React from "react";
import { ArrowDown, ArrowRight, Download } from "lucide-react";
import { useIntro } from "@/components/providers/IntroProvider";
import { PortraitBinaryField } from "@/components/sections/PortraitBinaryField";
import { SafeImage } from "@/components/ui/SafeImage";
import { GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import { hero, profile } from "@/data/profile";
import { cn } from "@/lib/cn";
import { scrollToSection } from "@/lib/scroll";

const delayStyle = (step: number) => ({ "--d": step }) as React.CSSProperties;

export function HeroSection() {
  const { introOpen, introLeaving } = useIntro();
  const [hasScrolled, setHasScrolled] = React.useState(false);

  const ready = !introOpen || introLeaving;
  const [firstName, ...restNames] = profile.name.split(" ");
  const lastName = restNames.join(" ");

  React.useEffect(() => {
    const onScroll = () => {
      setHasScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (event: React.MouseEvent, id: string) => {
    event.preventDefault();
    scrollToSection(id);
  };

  return (
    <div
      data-hero-ready={ready}
      className="relative flex min-h-[calc(100svh-6.5rem)] flex-col justify-between py-4 sm:py-8"
    >
      <div className="my-auto grid grid-cols-1 items-center gap-3 lg:grid-cols-12 lg:gap-12">
        {/* Left: Copy & Primary Actions */}
        <div
          data-bg-clear="soft"
          className="space-y-6 text-center lg:col-span-6 lg:text-left"
        >
          {/* Status Pill */}
          <div className="hero-up" style={delayStyle(0)}>
            <div className="liquid-glass inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-accent animate-pulse"
              />
              <span className="font-sans text-xs uppercase tracking-[0.12em] text-accent">
                {hero.status}
              </span>
            </div>
          </div>

          {/* Display Name & Role */}
          <div className="space-y-3.5">
            <h1
              className="hero-up font-heading text-4xl leading-[1.06] font-semibold tracking-[-0.028em] sm:text-6xl lg:text-[4.25rem]"
              style={delayStyle(1)}
            >
              <span>{firstName}</span>{" "}
              {lastName ? (
                <span className="copper-gradient-text">{lastName}</span>
              ) : null}
            </h1>

            <div className="hero-up space-y-1.5" style={delayStyle(2)}>
              <p className="font-heading text-lg text-foreground sm:text-2xl">
                {hero.focus.trim() ? (
                  <>
                    <span className="text-accent">{hero.focus}</span>{" "}
                    <span className="text-muted">·</span>{" "}
                  </>
                ) : null}
                {profile.title}
              </p>
              {hero.specialty ? (
                <p className="font-sans text-sm font-medium tracking-wide text-accent-secondary">
                  {hero.specialty}
                </p>
              ) : null}
            </div>
          </div>

          {/* Intro Bio */}
          <p
            className="hero-up mx-auto max-w-2xl text-base leading-relaxed text-muted sm:text-lg lg:mx-0"
            style={delayStyle(3)}
          >
            {hero.lead}
          </p>

          {/* Desktop Primary CTA, Resume Downloads & Social Links (lg+ unchanged) */}
          <div
            className="hero-up hidden flex-wrap items-center gap-2 pt-2 sm:gap-2.5 lg:flex lg:flex-nowrap lg:justify-start"
            style={delayStyle(4)}
          >
            <a
              href="#projects"
              onClick={(event) => handleNavClick(event, "projects")}
              className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2.5 text-[13px] font-semibold text-white shadow-lg transition hover:scale-[1.02] active:scale-[0.99] sm:py-3 sm:text-sm"
              style={{ background: "var(--cs-btn-primary)" }}
            >
              <span>View Projects</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            {profile.links.cv ? (
              <a
                href={profile.links.cv}
                download
                className="liquid-glass liquid-glass-interactive inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl px-3 py-2.5 text-[13px] font-medium text-foreground sm:gap-2 sm:px-3.5 sm:py-3 sm:text-sm"
              >
                <Download
                  className="h-3.5 w-3.5 text-accent sm:h-4 sm:w-4"
                  aria-hidden="true"
                />
                <span>SE Resume</span>
              </a>
            ) : null}

            {profile.links.cvDevops ? (
              <a
                href={profile.links.cvDevops}
                download
                className="liquid-glass liquid-glass-interactive inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl px-3 py-2.5 text-[13px] font-medium text-foreground sm:gap-2 sm:px-3.5 sm:py-3 sm:text-sm"
              >
                <Download
                  className="h-3.5 w-3.5 text-accent-secondary sm:h-4 sm:w-4"
                  aria-hidden="true"
                />
                <span>DevOps Resume</span>
              </a>
            ) : null}

            <span
              aria-hidden="true"
              className="mx-0.5 hidden h-7 w-px shrink-0 sm:inline-block"
              style={{ backgroundColor: "var(--cs-divider)" }}
            />

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
                className="liquid-glass liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground"
              >
                <GithubIcon className="h-4.5 w-4.5" />
              </a>
              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
                className="liquid-glass liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground"
              >
                <LinkedinIcon className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Right: Clean Frameless Hero Portrait with Animated Copper Slate Backdrop */}
        <div
          className="hero-up -mt-5 flex justify-center pt-3 lg:col-span-6 lg:mt-0 lg:justify-end lg:pt-0"
          style={delayStyle(2.5)}
        >
          <div
            data-bg-clear="portrait"
            className="relative flex w-full max-w-[420px] items-center justify-center sm:max-w-[440px] lg:max-w-[var(--hero-photo-max)] lg:translate-x-8 xl:translate-x-12"
            style={
              {
                "--hero-photo-max": `${hero.photo.size ?? 560}px`,
              } as React.CSSProperties
            }
          >
            <PortraitBinaryField />

            <div className="relative z-10 w-full origin-bottom scale-[1.12] sm:scale-100">
              <SafeImage
                src={hero.photo.src}
                alt={hero.photo.alt}
                width={hero.photo.width}
                height={hero.photo.height}
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 440px, 700px"
                priority
                draggable={false}
                className="relative z-10 h-auto w-full object-contain select-none"
                style={{
                  ...(hero.photo.scale && hero.photo.scale !== 1
                    ? { transform: `scale(${hero.photo.scale})` }
                    : {}),
                  WebkitMaskImage:
                    "linear-gradient(to bottom, #000 0%, #000 72%, transparent 98%), radial-gradient(ellipse 88% 92% at 50% 44%, #000 66%, transparent 100%)",
                  WebkitMaskComposite: "source-in",
                  maskImage:
                    "linear-gradient(to bottom, #000 0%, #000 72%, transparent 98%), radial-gradient(ellipse 88% 92% at 50% 44%, #000 66%, transparent 100%)",
                  maskComposite: "intersect",
                }}
                fallback={<PortraitPlaceholder />}
              />
            </div>
          </div>
        </div>

        {/* Mobile Actions Below Portrait (< lg only): Profiles on Row 1, Resumes on Row 2 */}
        <div
          className="hero-up flex flex-col items-center gap-3 pt-1 lg:hidden"
          style={delayStyle(4)}
        >
          {/* Row 1: Profile Buttons */}
          <div className="flex items-center justify-center gap-3">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              title="GitHub"
              className="liquid-glass liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground"
            >
              <GithubIcon className="h-4.5 w-4.5" />
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              title="LinkedIn"
              className="liquid-glass liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground"
            >
              <LinkedinIcon className="h-4.5 w-4.5" />
            </a>
          </div>

          {/* Row 2: Resume Download Buttons — Revealed Once User Scrolls on Mobile */}
          {profile.links.cv || profile.links.cvDevops ? (
            <div
              aria-hidden={!hasScrolled}
              className={cn(
                "flex flex-nowrap items-center justify-center gap-2.5 transition-all duration-300 ease-out",
                hasScrolled
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-2.5 opacity-0"
              )}
            >
              {profile.links.cv ? (
                <a
                  href={profile.links.cv}
                  download
                  tabIndex={hasScrolled ? 0 : -1}
                  className="liquid-glass liquid-glass-interactive inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl px-3.5 py-2.5 text-[13px] font-medium text-foreground sm:gap-2 sm:px-4 sm:py-3 sm:text-sm"
                >
                  <Download
                    className="h-3.5 w-3.5 text-accent sm:h-4 sm:w-4"
                    aria-hidden="true"
                  />
                  <span>SE Resume</span>
                </a>
              ) : null}

              {profile.links.cvDevops ? (
                <a
                  href={profile.links.cvDevops}
                  download
                  tabIndex={hasScrolled ? 0 : -1}
                  className="liquid-glass liquid-glass-interactive inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl px-3.5 py-2.5 text-[13px] font-medium text-foreground sm:gap-2 sm:px-4 sm:py-3 sm:text-sm"
                >
                  <Download
                    className="h-3.5 w-3.5 text-accent-secondary sm:h-4 sm:w-4"
                    aria-hidden="true"
                  />
                  <span>DevOps Resume</span>
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Scroll Down Cue */}
      <div
        className="hero-up mt-8 flex justify-center sm:mt-10"
        style={delayStyle(5.2)}
      >
        <a
          href="#stats"
          onClick={(event) => handleNavClick(event, "stats")}
          aria-label="Scroll to key metrics"
          className="group inline-flex flex-col items-center gap-1.5 font-sans text-xs uppercase tracking-[0.16em] text-muted transition hover:text-foreground"
        >
          <span>Scroll</span>
          <ArrowDown
            className="h-4 w-4 text-accent transition-transform group-hover:translate-y-1"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}

function PortraitPlaceholder() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="h-full w-full object-cover"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Portrait placeholder"
    >
      <defs>
        <linearGradient id="heroStudioBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="52%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1C1410" />
        </linearGradient>
        <radialGradient id="heroCopperRim" cx="18%" cy="32%" r="60%">
          <stop offset="0%" stopColor="#EA580C" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="heroSteelRim" cx="85%" cy="22%" r="55%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="heroJacketGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="heroFaceGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDBA74" stopOpacity="0.28" />
          <stop offset="48%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      <rect width="400" height="500" fill="url(#heroStudioBg)" />
      <rect width="400" height="500" fill="url(#heroCopperRim)" />
      <rect width="400" height="500" fill="url(#heroSteelRim)" />

      <circle
        cx="200"
        cy="205"
        r="118"
        fill="none"
        stroke="rgba(255,255,255,0.10)"
        strokeWidth="1"
      />
      <circle
        cx="200"
        cy="205"
        r="154"
        fill="none"
        stroke="rgba(251,146,60,0.18)"
        strokeWidth="1"
        strokeDasharray="4 6"
      />

      <path
        d="M54 500 C62 396, 114 344, 200 344 C286 344, 338 396, 346 500 Z"
        fill="url(#heroJacketGrad)"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.5"
      />
      <path
        d="M156 350 L200 412 L244 350"
        fill="none"
        stroke="rgba(251,146,60,0.65)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="176" y="294" width="48" height="60" rx="20" fill="#1E293B" />
      <rect
        x="136"
        y="138"
        width="128"
        height="168"
        rx="64"
        fill="url(#heroFaceGrad)"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.75"
      />
      <path
        d="M135 202 C135 144, 166 122, 204 124 C244 126, 266 150, 265 198 C252 174, 232 164, 198 164 C166 164, 148 176, 135 202 Z"
        fill="#0B111A"
      />
    </svg>
  );
}

