import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageContext";
import { SiteSettingsProvider } from "@/components/SiteSettingsContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const inter = Inter({ subsets: ["latin"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#002B49",
};

export const metadata: Metadata = {
  title: "SLMS Marine & Offshore Training Center | Maritime Training & Verification",
  description: "Official Maritime & Offshore Training Center & STCW Certificate Verification Portal - SLMS Marine & Offshore Training Center.",
  keywords: ["SLMS Marine & Offshore Training Center", "SLMS", "Maritime Training", "Offshore Training", "STCW Certification", "Seafarer Verification"],
  authors: [{ name: "SLMS Marine & Offshore Training Center" }],
  icons: {
    icon: "/ctc-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${inter.className} min-h-full flex flex-col bg-slate-50 text-slate-900 selection:bg-[#0088CC] selection:text-white`}>
        <SiteSettingsProvider>
          <LanguageProvider>
            <Header />
            <div className="flex-1">
              {children}
            </div>
            <Footer />
          </LanguageProvider>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
