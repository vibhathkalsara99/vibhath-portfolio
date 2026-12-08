"use client";

import * as React from "react";
import { ArrowLeftRight, Braces } from "lucide-react";
import {
  siAnsible,
  siArduino,
  siC,
  siCplusplus,
  siCss,
  siDjango,
  siDocker,
  siEasyeda,
  siExpo,
  siExpress,
  siFigma,
  siFirebase,
  siFramer,
  siGit,
  siGithub,
  siGithubactions,
  siGrafana,
  siGraphql,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siKubernetes,
  siLinux,
  siMongodb,
  siMysql,
  siNetlify,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siOpencv,
  siOpenjdk,
  siPostgresql,
  siPostman,
  siPrisma,
  siPrometheus,
  siPython,
  siRaspberrypi,
  siReact,
  siRedis,
  siSocketdotio,
  siSpringboot,
  siSupabase,
  siSwagger,
  siTailwindcss,
  siTerraform,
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
  jwt: siJsonwebtokens,
  jsonwebtokens: siJsonwebtokens,
  "json web tokens": siJsonwebtokens,
  nextjs: siNextdotjs,
  "next.js": siNextdotjs,
  "next js": siNextdotjs,
  react: siReact,
  "react.js": siReact,
  "react native": siReact,
  tailwindcss: siTailwindcss,
  "tailwind css": siTailwindcss,
  framer: siFramer,
  "framer motion": siFramer,
  typescript: siTypescript,
  javascript: siJavascript,
  java: siOpenjdk,
  openjdk: siOpenjdk,
  c: siC,
  python: siPython,
  postgresql: siPostgresql,
  mysql: siMysql,
  mongodb: siMongodb,
  redis: siRedis,
  docker: siDocker,
  linux: siLinux,
  grafana: siGrafana,
  expo: siExpo,
  githubactions: siGithubactions,
  "github actions": siGithubactions,
  "git actions": siGithubactions,
  github: siGithub,
  netlify: siNetlify,
  vercel: siVercel,
  git: siGit,
  figma: siFigma,
  postman: siPostman,
  prisma: siPrisma,
  express: siExpress,
  django: siDjango,
  vite: siVite,
  vitejs: siVite,
  html: siHtml5,
  html5: siHtml5,
  css: siCss,
  css3: siCss,
  cplusplus: siCplusplus,
  "c++": siCplusplus,
  socketio: siSocketdotio,
  "socket.io": siSocketdotio,
  swagger: siSwagger,
  firebase: siFirebase,
  supabase: siSupabase,
  kubernetes: siKubernetes,
  arduino: siArduino,
  raspberrypi: siRaspberrypi,
  "raspberry pi": siRaspberrypi,
  easyeda: siEasyeda,
  opencv: siOpencv,
  "computer vision": siOpencv,
  terraform: siTerraform,
  prometheus: siPrometheus,
  ansible: siAnsible,
  nginx: siNginx,
};

interface TechIconProps {
  name: string;
  icon?: string;
  glyph?: string;
  size?: number;
  className?: string;
}

function AwsVectorIcon({
  size,
  className,
}: {
  size: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 24"
      width={Math.round(size * 1.25)}
      height={size}
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <text
        x="16"
        y="13"
        textAnchor="middle"
        fill="currentColor"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
        letterSpacing="-0.03em"
      >
        aws
      </text>
      <path
        d="M5.5 17.5C11.2 21.2 20.6 21.2 26.2 17.4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M23.5 16.5L26.9 17.1L25.4 20.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Resolves a technology icon in clean tiers:
 * 1. Explicit custom SVG path in `/public/tech/...`
 * 2. Dedicated vector icons (`REST APIs`, `WebSockets`, `AWS`)
 * 3. Official vector path from `simple-icons`
 * 4. Clean Copper Slate typographic glyph badge fallback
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
        "inline-flex items-center justify-center rounded-md font-sans text-xs font-semibold uppercase leading-none text-accent",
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

  // Dedicated icons not shipped in simple-icons
  if (key === "rest apis" || key === "rest api" || key === "rest") {
    return (
      <Braces
        size={size}
        strokeWidth={2.1}
        aria-hidden="true"
        className={cn("shrink-0", className)}
      />
    );
  }

  if (key === "websockets" || key === "web sockets" || key === "websocket") {
    return (
      <ArrowLeftRight
        size={size}
        strokeWidth={2.1}
        aria-hidden="true"
        className={cn("shrink-0", className)}
      />
    );
  }

  if (key === "aws" || key === "amazon web services") {
    return <AwsVectorIcon size={size} className={className} />;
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
