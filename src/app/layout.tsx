import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FOOD'SS DEN | Premium Dining Experience",
  description:
    "Experience modern dining with our digital menu and real-time QR ordering system. Premium restaurant in the heart of the city.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark antialiased h-full`}>
      <body className="min-h-full flex flex-col bg-[#030712] text-gray-50 selection:bg-yellow-500/30 selection:text-yellow-400">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
