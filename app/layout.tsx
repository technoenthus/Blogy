import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blogy — AI Blog Engine",
  description: "AI-powered SEO blog generation pipeline",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-[#0A0A0A] text-white">{children}</body>
    </html>
  );
}
