import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { DockAssistant } from "@/components/dock-assistant";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: SITE_NAME,
  url: SITE_URL,
  description:
    "Accessible React components, AI interfaces, and product blocks powered by Base UI and Tailwind CSS v4.",
  programmingLanguage: ["TypeScript", "React", "CSS"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${displayFont.variable} overflow-x-clip`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen overflow-x-clip bg-background text-foreground">
        <div className="dive-root isolate flex min-h-screen flex-col overflow-x-clip">
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <DockAssistant />
          </ThemeProvider>
        </div>
      </body>
    </html>
  );
}
