"use client";

import * as React from "react";
import {
  siCplusplus,
  siDjango,
  siDocker,
  siExpress,
  siFigma,
  siFirebase,
  siFramer,
  siGit,
  siGithub,
  siGithubactions,
  siGraphql,
  siHtml5,
  siJavascript,
  siKubernetes,
  siLinux,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPostman,
  siPrisma,
  siPython,
  siReact,
  siRedis,
  siSocketdotio,
  siSpringboot,
  siSupabase,
  siSwagger,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVite,
  type SimpleIcon,
} from "simple-icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/cn";

const ICON_MAP: Record<string, SimpleIcon> = {
  nodejs: siNodedotjs,
  "node.js": siNodedotjs,
  spring: siSpringboot,
  springboot: siSpringboot,
  "spring boot": siSpringboot,
  graphql: siGraphql,
  nextjs: siNextdotjs,
  "next.js": siNextdotjs,
  react: siReact,
  tailwindcss: siTailwindcss,
  "tailwind css": siTailwindcss,
  framer: siFramer,
  "framer motion": siFramer,
  typescript: siTypescript,
  javascript: siJavascript,
  python: siPython,
  postgresql: siPostgresql,
  mysql: siMysql,
  mongodb: siMongodb,
  redis: siRedis,
  docker: siDocker,
  linux: siLinux,
  githubactions: siGithubactions,
  "github actions": siGithubactions,
  github: siGithub,
  vercel: siVercel,
  git: siGit,
  figma: siFigma,
  postman: siPostman,
  prisma: siPrisma,
  express: siExpress,
  django: siDjango,
  vite: siVite,
  vitejs: siVite,
  html5: siHtml5,
  cplusplus: siCplusplus,
  "c++": siCplusplus,
  socketio: siSocketdotio,
  "socket.io": siSocketdotio,
  swagger: siSwagger,
  firebase: siFirebase,
  supabase: siSupabase,
  kubernetes: siKubernetes,
};

interface TechIconProps {
  name: string;
  icon?: string;
  glyph?: string;
  size?: number;
  className?: string;
}

/**
 * Resolves a technology icon in 3 clean tiers:
 * 1. Custom SVG dropped into `/public/tech/<icon>.svg` (when `icon` starts with `/` or isn't in simple-icons)
 * 2. Official vector path from `simple-icons` (matched by `icon` slug or normalized `name`)
 * 3. Clean Copper Slate typographic glyph badge fallback
 */
export function TechIcon({
  name,
  icon,
  glyph,
  size = 18,
  className,
}: TechIconProps) {
  const key = (icon ?? name).trim().toLowerCase();
  const si = ICON_MAP[key];

  const fallbackBadge = (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center rounded-md font-sans text-[10px] font-semibold uppercase leading-none text-accent",
        className
      )}
      style={{ width: size + 4, height: size + 4 }}
    >
      {(glyph ?? name.slice(0, 2)).slice(0, 3)}
    </span>
  );

  // Explicit custom file path in /public/tech/
  if (icon && icon.startsWith("/")) {
    return (
      <SafeImage
        src={icon}
        alt={name}
        width={size}
        height={size}
        className={cn("object-contain", className)}
        style={{ width: size, height: size }}
        fallback={fallbackBadge}
      />
    );
  }

  // Official simple-icons vector SVG
  if (si) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="currentColor"
        aria-hidden="true"
        className={cn("shrink-0", className)}
      >
        <path d={si.path} />
      </svg>
    );
  }

  // Try /public/tech/<slug>.svg if custom slug was passed, falling back gracefully to glyph
  if (icon) {
    return (
      <SafeImage
        src={`/tech/${icon}.svg`}
        alt={name}
        width={size}
        height={size}
        className={cn("object-contain", className)}
        style={{ width: size, height: size }}
        fallback={fallbackBadge}
      />
    );
  }

  return fallbackBadge;
}

