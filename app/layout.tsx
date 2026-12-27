import type { Metadata, Viewport } from "next";
import { ThemeController } from "@/components/theme-controller";
import { displayFont, textFont } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vidare – taxi when SL leaves you stranded",
  description: "Vidare orders and pays your taxi when SL traffic breaks down, and claims the cost from SL for you.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#070b14",
};

/** Applies the saved theme before first paint to avoid a flash. Night is the default, like the website (see store.ts). */
const themeScript = `(function(){try{var p=JSON.parse(localStorage.getItem('vidare')||'{}');var s=p.state||{};var t=s.theme||'dark';if(!p.version&&t==='system')t='dark';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);if(s.lang)document.documentElement.lang=s.lang;}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${textFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh antialiased">
        <ThemeController />
        {children}
      </body>
    </html>
  );
}
