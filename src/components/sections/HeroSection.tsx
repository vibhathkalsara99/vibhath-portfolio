"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowDown, ArrowRight, Download, Sparkles } from "lucide-react";
import { useIntro } from "@/components/providers/IntroProvider";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import { hero, profile } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { scrollToSection } from "@/lib/scroll";

const delayStyle = (step: number) => ({ "--d": step }) as React.CSSProperties;

export function HeroSection() {
  const { introOpen, introLeaving } = useIntro();
  const reduced = useReducedMotion();
  const portraitRef = React.useRef<HTMLDivElement>(null);

  const ready = !introOpen || introLeaving;
  const [firstName, ...restNames] = profile.name.split(" ");
  const lastName = restNames.join(" ");

  const handlePortraitMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !portraitRef.current) return;
    const rect = portraitRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    portraitRef.current.style.transform = `perspective(900px) rotateY(${(px * 7).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg)`;
  };

  const handlePortraitLeave = () => {
    if (!portraitRef.current) return;
    portraitRef.current.style.transform =
      "perspective(900px) rotateY(0deg) rotateX(0deg)";
  };

  const handleNavClick = (event: React.MouseEvent, id: string) => {
    event.preventDefault();
    scrollToSection(id);
  };

  return (
    <div
      data-hero-ready={ready}
      className="relative flex min-h-[calc(100svh-6.5rem)] flex-col justify-between py-4 sm:py-8"
    >
      <div className="my-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Copy & Primary Actions */}
        <div className="space-y-6 lg:col-span-7">
          {/* Status Pill */}
          <div className="hero-up" style={delayStyle(0)}>
            <div className="liquid-glass inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-accent animate-pulse"
              />
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
                01 // {hero.status}
              </span>
            </div>
          </div>

          {/* Display Name & Role */}
          <div className="space-y-3">
            <h1
              className="hero-up font-heading text-4xl leading-[1.06] font-semibold tracking-[-0.025em] sm:text-5xl lg:text-[3.5rem]"
              style={delayStyle(1)}
            >
              <span>{firstName}</span>{" "}
              {lastName ? (
                <span className="copper-gradient-text">{lastName}</span>
              ) : null}
            </h1>

            <div className="hero-up space-y-1" style={delayStyle(2)}>
              <p className="font-heading text-lg text-foreground sm:text-xl">
                <span className="text-accent">{hero.focus}</span>{" "}
                <span className="text-muted">·</span> {profile.title}
              </p>
              {hero.specialty ? (
                <p className="font-mono text-xs tracking-wider text-accent-secondary">
                  {hero.specialty}
                </p>
              ) : null}
            </div>
          </div>

          {/* Intro Bio */}
          <p
            className="hero-up max-w-xl text-sm leading-relaxed text-muted sm:text-base"
            style={delayStyle(3)}
          >
            {hero.lead}
          </p>

          {/* Primary Buttons & Social Links */}
          <div
            className="hero-up flex flex-wrap items-center gap-3 pt-1"
            style={delayStyle(4)}
          >
            <a
              href="#projects"
              onClick={(event) => handleNavClick(event, "projects")}
              className="group inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-semibold text-white shadow-lg transition hover:scale-[1.02] active:scale-[0.99] sm:text-sm"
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
                className="liquid-glass liquid-glass-interactive inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-medium text-foreground sm:text-sm"
              >
                <Download className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Resume</span>
              </a>
            ) : null}

            <span
              aria-hidden="true"
              className="mx-1 hidden h-6 w-px sm:inline-block"
              style={{ backgroundColor: "var(--cs-divider)" }}
            />

            <div className="flex items-center gap-2">
              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="liquid-glass liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="liquid-glass liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Currently Building Note */}
          {hero.currentlyBuilding ? (
            <div className="hero-up pt-1" style={delayStyle(4.6)}>
              <div className="inline-flex flex-wrap items-center gap-2 text-xs text-muted">
                <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span className="font-mono uppercase tracking-wider text-foreground">
                  Building
                </span>
                <span>
                  <strong className="font-medium text-accent">
                    {hero.currentlyBuilding.name}
                  </strong>{" "}
                  — {hero.currentlyBuilding.text}
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right: 3D-Tilt Liquid-Glass Portrait Frame */}
        <div
          className="hero-up flex justify-center lg:col-span-5 lg:justify-end"
          style={delayStyle(2.5)}
        >
          <div
            ref={portraitRef}
            onMouseMove={handlePortraitMove}
            onMouseLeave={handlePortraitLeave}
            className="relative w-full max-w-sm transition-transform duration-200 ease-out"
            style={{ transformStyle: "preserve-3d" }}
          >
            <LiquidCard interactive={false} className="rounded-[2rem] p-3.5">
              <div className="space-y-3">
                {/* Portrait Canvas */}
                <div
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.45rem] border"
                  style={{ borderColor: "var(--cs-glass-border)" }}
                >
                  {hero.photo.src ? (
                    <Image
                      src={hero.photo.src}
                      alt={hero.photo.alt}
                      width={hero.photo.width}
                      height={hero.photo.height}
                      priority
                      draggable={false}
                      className="h-full w-full object-cover select-none"
                    />
                  ) : (
                    <PortraitPlaceholder />
                  )}

                  {/* Subtle Bottom Nameplate */}
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-white backdrop-blur-md">
                    <div className="min-w-0">
                      <p className="font-heading truncate text-xs leading-tight">
                        {profile.name}
                      </p>
                      <p className="font-mono truncate text-[11px] opacity-80">
                        {profile.location}
                      </p>
                    </div>
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                  </div>
                </div>

                {/* Technical Caption Strip */}
                <div className="flex items-center justify-between px-1 font-mono text-xs">
                  <span className="uppercase tracking-wider text-muted">
                    SYS // ACTIVE
                  </span>
                  <span className="text-accent-secondary">
                    {hero.focus.toUpperCase()}
                  </span>
                </div>
              </div>
            </LiquidCard>

            {/* Floating Liquid-Glass Tech Badges */}
            {hero.badges[0] ? (
              <div className="animate-float-slow liquid-glass absolute -top-4 -right-3 hidden items-center gap-2 rounded-2xl px-3.5 py-2 shadow-xl sm:flex">
                <span className="h-2 w-2 rounded-full bg-accent-secondary" />
                <span className="font-mono text-xs font-medium text-foreground">
                  {hero.badges[0]}
                </span>
              </div>
            ) : null}

            {hero.badges[1] ? (
              <div className="animate-float-slow-delay liquid-glass absolute -bottom-4 -left-3 hidden items-center gap-2 rounded-2xl px-3.5 py-2 shadow-xl sm:flex">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className="font-mono text-xs font-medium text-foreground">
                  {hero.badges[1]}
                </span>
              </div>
            ) : null}
          </div>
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
          className="group inline-flex flex-col items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-muted transition hover:text-foreground"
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

