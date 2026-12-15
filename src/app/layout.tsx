import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: `${SITE_NAME}: منصة تعليمية ومكتبة رقمية شخصية`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-stone-50 text-stone-900 antialiased [font-family:'Segoe_UI',Tahoma,'Noto_Sans_Arabic',sans-serif]">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
