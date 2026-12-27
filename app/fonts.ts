import localFont from "next/font/local";

// Unbounded + Inter (both SIL OFL 1.1, from Google Fonts), self-hosted via Fontsource so the website and the app
// build and run with no network – useful on venue wifi.
export const displayFont = localFont({
  src: [
    { path: "../node_modules/@fontsource/unbounded/files/unbounded-latin-700-normal.woff2", weight: "700" },
    { path: "../node_modules/@fontsource/unbounded/files/unbounded-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-display",
  display: "swap",
});

export const textFont = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-text",
  display: "swap",
});
