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
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${outfit.variable}`}>
      <head>
        <meta name="color-scheme" content="light dark" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,900;1,600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="font-sans">
        {hasClerk ? (
          <ClerkProvider appearance={{ theme: shadcn }}>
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
