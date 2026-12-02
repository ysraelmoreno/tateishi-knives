import { Manrope, Shippori_Mincho } from "next/font/google";

// Fontes da Washi, servidas pelo próprio site (next/font). As variáveis alimentam --serif/--sans em tokens.css.
export const serif = Shippori_Mincho({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
});

export const sans = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-sans" });

export const fontVars = `${serif.variable} ${sans.variable}`;
