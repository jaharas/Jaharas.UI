import type { Metadata } from "next";
import { Figtree, Geist_Mono, Young_Serif } from "next/font/google";
import "./globals.css";

// Body, labels, prices (docs/lld.md A3)
const figtree = Figtree({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

// Display and headings
const youngSerif = Young_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "Jaharas · Handmade bead jewellery",
  description: "Bead jewellery we string by hand, one piece at a time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${figtree.variable} ${youngSerif.variable} ${geistMono.variable} h-full font-sans antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        {children}
      </body>
    </html>
  );
}
