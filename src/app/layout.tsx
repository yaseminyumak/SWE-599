import type { Metadata } from "next";
import { DM_Serif_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const dmSerif = DM_Serif_Display({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-dm-serif",
});

const dmSans = DM_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "elce",
  description: "Zanaat tutkunları ve üreticiler için topluluk.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${dmSerif.variable} ${dmSans.variable}`}>
      <body className="min-h-screen bg-background text-foreground font-sans">
        <AuthProvider>
          <Header />
          <main className="mx-auto min-h-[65vh] max-w-7xl px-5 pt-6 sm:px-8">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
