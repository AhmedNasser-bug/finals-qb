import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { ClerkProvider } from "@clerk/nextjs"
import { shadcn } from "@clerk/ui/themes"
import "./globals.css"
import "katex/dist/katex.min.css"
const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

const clerkAppearance: React.ComponentProps<typeof ClerkProvider>["appearance"] = {
  theme: shadcn,
  variables: {
    colorPrimary: "hsl(var(--primary))",
    colorPrimaryForeground: "hsl(var(--primary-foreground))",
    colorBackground: "hsl(var(--card))",
    colorForeground: "hsl(var(--foreground))",
    colorMuted: "hsl(var(--muted))",
    colorMutedForeground: "hsl(var(--muted-foreground))",
    colorNeutral: "hsl(var(--foreground))",
    colorDanger: "hsl(var(--status-danger))",
    colorSuccess: "hsl(var(--status-success))",
    colorWarning: "hsl(var(--status-warning))",
    colorInput: "hsl(var(--card))",
    colorInputForeground: "hsl(var(--foreground))",
    colorBorder: "hsl(var(--frame-border))",
    colorShadow: "hsl(var(--shadow-ink))",
    colorRing: "hsl(var(--foreground))",
    colorModalBackdrop: "hsl(var(--scrim) / 0.78)",
    fontFamily: "var(--font-sans)",
    fontFamilyButtons: "var(--font-mono)",
    fontFamilyMono: "var(--font-mono)",
    borderRadius: "2px",
  },
  elements: {
    cardBox: {
      border: "2.5px solid hsl(var(--frame-border))",
      boxShadow: "7px 7px 0 hsl(var(--shadow-ink))",
      borderRadius: "2px",
    },
    card: {
      backgroundColor: "hsl(var(--card))",
      color: "hsl(var(--foreground))",
      borderRadius: "2px",
      boxShadow: "none",
    },
    popoverBox: {
      border: "2px solid hsl(var(--frame-border))",
      boxShadow: "4px 4px 0 hsl(var(--shadow-ink))",
      borderRadius: "2px",
    },
    modalContent: {
      borderRadius: "2px",
    },
    modalBackdrop: {
      backgroundColor: "hsl(var(--scrim) / 0.78)",
    },
    headerTitle: {
      fontFamily: "var(--font-serif)",
      fontWeight: "900",
      color: "hsl(var(--foreground))",
    },
    headerSubtitle: {
      fontFamily: "var(--font-sans)",
      color: "hsl(var(--muted-foreground))",
    },
    formButtonPrimary: {
      backgroundColor: "hsl(var(--primary))",
      color: "hsl(var(--primary-foreground))",
      border: "2px solid hsl(var(--frame-border))",
      boxShadow: "4px 4px 0 hsl(var(--shadow-ink))",
      borderRadius: "2px",
      fontFamily: "var(--font-mono)",
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: "0.14em",
    },
    formButtonReset: {
      fontFamily: "var(--font-mono)",
      color: "hsl(var(--foreground))",
      borderRadius: "2px",
    },
    formFieldInput: {
      backgroundColor: "hsl(var(--card))",
      color: "hsl(var(--foreground))",
      border: "2px solid hsl(var(--frame-border))",
      borderRadius: "2px",
      boxShadow: "none",
      "&:focus-visible": {
        boxShadow: "4px 4px 0 hsl(var(--primary))",
        outline: "2px solid hsl(var(--foreground))",
        outlineOffset: "2px",
      },
    },
    input: {
      backgroundColor: "hsl(var(--card))",
      color: "hsl(var(--foreground))",
    },
    formFieldLabel: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.75rem",
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: "0.12em",
      color: "hsl(var(--foreground))",
    },
    socialButtonsBlockButton: {
      backgroundColor: "hsl(var(--card))",
      color: "hsl(var(--foreground))",
      border: "2px solid hsl(var(--frame-border))",
      boxShadow: "4px 4px 0 hsl(var(--shadow-ink))",
      borderRadius: "2px",
      fontFamily: "var(--font-mono)",
      fontWeight: "700",
    },
    dividerLine: {
      backgroundColor: "hsl(var(--frame-border))",
    },
    badge: {
      backgroundColor: "hsl(var(--foreground))",
      color: "hsl(var(--background))",
      border: "2px solid hsl(var(--frame-border))",
      borderRadius: "2px",
      fontFamily: "var(--font-mono)",
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: "0.12em",
    },
    footer: {
      backgroundColor: "hsl(var(--surface-deep))",
      borderTop: "2px solid hsl(var(--frame-border))",
    },
    footerActionLink: {
      color: "hsl(var(--foreground))",
      fontWeight: "700",
      textDecoration: "underline",
      textUnderlineOffset: "3px",
    },
    userButtonPopoverCard: {
      backgroundColor: "hsl(var(--card))",
      color: "hsl(var(--foreground))",
      border: "2px solid hsl(var(--frame-border))",
      boxShadow: "4px 4px 0 hsl(var(--shadow-ink))",
      borderRadius: "2px",
    },
  },
}

// Offline-resilient font fallback for --font-display (configured in globals.css)
const outfit = {
  variable: "",
}

export const metadata: Metadata = {
  title: "Finalist | High-Performance Exam Mastery Engine",
  description:
    "Rehearse your finals with Speedrun, Survival, Hardcore, and SuperMemo SM-2 spaced retrieval. Load any syllabus as JSON, track response latency, and earn S+ mastery.",
  generator: "v0.dev",
}

import { Providers } from "@/app/providers"

import { MicrosoftClarity } from "@/components/analytics/clarity-analytics"
import { GoogleAnalytics } from "@/components/analytics/google-analytics"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const content = (
    <Providers>
      {children}
    </Providers>
  )

  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable} ${outfit.variable}`}>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var id=localStorage.getItem('mold_v2_color_theme');var d=['archival-obsidian','amber-phosphor','cyber-emerald','midnight-sapphire','crimson-dracula','solar-sepia','synthwave-neon','nordic-frost'];if(id&&d.indexOf(id)!==-1){var r=document.documentElement;r.setAttribute('data-theme-mode','dark');r.setAttribute('data-theme-id',id);r.style.colorScheme='dark';}}catch(e){}})();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,900;1,600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="font-sans">
        {hasClerk ? (
          <ClerkProvider appearance={clerkAppearance}>
            {content}
          </ClerkProvider>
        ) : (
          content
        )}
        <Analytics />
        <SpeedInsights />
        <GoogleAnalytics gaId="G-NE62TX80VB" />
        <MicrosoftClarity projectId="yvia03evn3" />
      </body>
    </html>
  )
}
