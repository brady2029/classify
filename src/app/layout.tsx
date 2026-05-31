import type { Metadata } from "next";
import { Inter, Mulish } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
  weight: ["600"],
});

export const metadata: Metadata = {
  title: "Classify — Help students learn better",
  description:
    "Help students learn better using Classify. AI-powered educational software built by experienced tutors.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${mulish.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
