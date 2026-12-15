import type { Metadata } from "next";
import { Inter, Manrope, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import SpaceBackground from "./components/SpaceBackground";


const bodyFont = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const headingFont = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const monoFont = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IET Clubs | The Living Campus",
  description:
    "Discover IET's Technical, Sports, Media, Literature, and Cultural clubs. Explore campus life, events, galleries, and opportunities to get involved.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${headingFont.variable} ${monoFont.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col">
      <SpaceBackground />
      <Navbar />
      <div className="relative z-10 flex min-h-screen flex-col">
        {children}
      </div>
    </body>
    </html>
  );
}
