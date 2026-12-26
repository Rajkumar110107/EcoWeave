import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant-garamond",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.AUTH_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000"
  ),
  title: {
    default: "EcoWeave Technologies — Innovation, Knowledge & Academic Excellence",
    template: "%s",
  },
  description:
    "EcoWeave Technologies empowers students and emerging technologists through applied internships, structured online learning, interdisciplinary research, and campus leadership.",
  openGraph: {
    type: "website",
    siteName: "EcoWeave Technologies",
    title: "EcoWeave Technologies — Innovation, Knowledge & Academic Excellence",
    description:
      "Applied internships, structured online learning, interdisciplinary research, and campus leadership.",
  },
  twitter: {
    card: "summary_large_image",
    title: "EcoWeave Technologies",
    description:
      "Empowering Innovation. Connecting Knowledge. Building Futures.",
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
      className={`${plusJakartaSans.variable} ${cormorantGaramond.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        {children}
      </body>
    </html>
  );
}
