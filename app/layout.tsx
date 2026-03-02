import type { Metadata } from "next";
import { Geist, Geist_Mono, Josefin_Sans, Lato } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const josefinSans = Josefin_Sans({
  variable: "--font-josefin",
  subsets: ["latin"],
});

const lato = Lato({
  variable: "--font-lato",
  weight: ["400"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KAGE — Hardware Security at Scale",
  description:
    "KAGE builds the infrastructure for hardware security at scale.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${josefinSans.variable} ${lato.variable} antialiased bg-[#161616] text-[#f7f5f2]`}
      >
        {children}
      </body>
    </html>
  );
}
