import { Geist_Mono, Instrument_Serif, Noto_Sans_JP, Space_Grotesk } from "next/font/google";

export const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
export const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
export const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
/** Japanese glyphs, used only on /ja. The browser fetches just the character slices a page uses. */
export const jp = Noto_Sans_JP({ subsets: ["latin"], variable: "--font-jp", display: "swap", preload: false });

export const SITE = "https://harihara-sudhan-sivakkumar.vercel.app";
