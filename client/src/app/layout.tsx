import type { Metadata } from "next";
import { Comfortaa, Montserrat, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/context/AuthContext";
import { TestNotice } from "@/components/layout/TestNotice";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const comfortaa = Comfortaa({
  variable: "--font-comfortaa",
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  weight: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "DinkHub (Testing) — Book Pickleball Courts Online";
const description =
  "Find an open pickleball court, book your hour, and pay online in minutes. Join Open Play sessions and clubs. Testing environment: bookings made here are not official.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Child pages set a short title ("Courts") and get the brand suffix.
  title: { default: title, template: "%s | DinkHub (Testing)" },
  description,
  // Testing deployment: keep every page out of search results.
  // Remove when the site goes live (see app/robots.ts).
  robots: { index: false, follow: false },
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: "DinkHub",
    images: [
      {
        url: "/metadataImage.png",
        width: 4560,
        height: 2565,
        alt: "DinkHub — Book pickleball courts online",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/metadataImage.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${comfortaa.variable} ${montserrat.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>{children}</AuthProvider>
        <TestNotice />
        <Analytics />
      </body>
    </html>
  );
}
