import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { assetPath } from "@/lib/assetPath";
import "./globals.css";

const hanken = localFont({ src: "./fonts/hanken-grotesk.woff2", weight: "100 900", display: "swap", variable: "--font-body" });
const plexMono = localFont({ src: "./fonts/ibm-plex-mono.woff2", weight: "500", display: "swap", variable: "--font-mono", preload: false });

const site = "https://gaugo47.github.io/Portfolio-website";
const description =
  "Portfolio de Gauthier Defoy, étudiant ingénieur en robotique à l’ESILV : robots, mécanique, électronique et logiciel. Stage recherché du 12 avril au 31 août 2027.";

export const metadata: Metadata = {
  metadataBase: new URL(`${site}/`),
  title: { default: "Gauthier Defoy, robotique", template: "%s | Gauthier Defoy" },
  description,
  icons: { icon: assetPath("/favicon.svg") },
  openGraph: {
    title: "Gauthier Defoy, robotique",
    description,
    type: "website",
    locale: "fr_FR",
    alternateLocale: "en_US",
    images: [{ url: `${site}/partage.jpg`, width: 1200, height: 630, alt: "Curiosité, adaptabilité, créativité. Gauthier Defoy, ESILV" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://prod.spline.design https://*.spline.design",
  "font-src 'self' data: https://www.gstatic.com",
  "connect-src 'self' data: blob: https://prod.spline.design https://*.spline.design https://www.gstatic.com https://unpkg.com",
  "child-src 'self' blob:",
  "worker-src 'self' blob:",
  "media-src 'self' data: blob:",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${hanken.variable} ${plexMono.variable}`}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body>{children}</body>
    </html>
  );
}
