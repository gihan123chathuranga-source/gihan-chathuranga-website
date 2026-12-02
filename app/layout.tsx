
import type { Metadata } from "next";
import Script from "next/script";
import { Newsreader, Instrument_Sans } from "next/font/google";
import "./globals.css";

import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { getCategoryTree } from "@/lib/wp";
import { SITE_URL } from "@/lib/category-config";

const serif = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  style: ["normal", "italic"],
  display: "swap",
  preload: true,
});

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: "Gihan Chathuranga – Knowledge Journal",

  description:
    "Insights and discoveries across Technology, Education, Aviation, History and Psychology.",

  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tree = await getCategoryTree();

  const navCategories = tree.map((c) => ({
    name: c.name,
    slug: c.slug,
    children: c.children.map((k) => ({
      name: k.name,
      slug: k.slug,
    })),
  }));

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${serif.variable} ${sans.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem("theme");

                if (
                  theme === "dark" ||
                  (!theme &&
                    window.matchMedia(
                      "(prefers-color-scheme: dark)"
                    ).matches)
                ) {
                  document.documentElement.classList.add("dark");
                }
              } catch (error) {}
            `,
          }}
        />
      </head>

      <body>
        <Nav categories={navCategories} />

        <main>{children}</main>

        <Footer />

        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3680095869095828"
          crossOrigin="anonymous"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
