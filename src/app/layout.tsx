import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Manrope } from "next/font/google";
import { AmbientBackground } from "@/components/layout/AmbientBackground";
import { CustomScrollbar } from "@/components/layout/CustomScrollbar";
import { Footer } from "@/components/layout/Footer";
import { IntroOverlay } from "@/components/layout/IntroOverlay";
import { MediaGuard } from "@/components/layout/MediaGuard";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { IntroProvider } from "@/components/providers/IntroProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { siteConfig } from "@/config/site";
import { activeTheme } from "@/config/theme";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vibhathdev.netlify.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: siteConfig.brand,
    template: `%s | ${siteConfig.brand}`,
  },
  description: siteConfig.description,
  keywords: [
    siteConfig.name,
    siteConfig.brand,
    "Full-Stack Software Engineer",
    "University of Moratuwa",
    "Next.js",
    "TypeScript",
    "Spring Boot",
    "Portfolio",
  ],
  authors: [{ name: siteConfig.name, url: SITE_URL }],
  creator: siteConfig.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: siteConfig.brand,
    title: siteConfig.brand,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.brand,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground selection:bg-accent/25 selection:text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme={activeTheme.defaultMode}
          enableSystem
          disableTransitionOnChange
        >
          <IntroProvider>
            <SmoothScroll />
            <MediaGuard />
            <AmbientBackground />
            <IntroOverlay />
            <Navbar />
            <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
              {children}
            </main>
            <Footer />
            <ScrollToTop />
            <CustomScrollbar />
          </IntroProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
