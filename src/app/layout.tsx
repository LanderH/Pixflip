import type { CSSProperties, ReactNode } from "react";
import { BRAND } from "@/config/brand";
import { THEME } from "@/config/theme";
import "./globals.css";

export const metadata = { title: BRAND.title, description: "Magnetic photo cube generator" };

const vars = Object.fromEntries(Object.entries(THEME.colors).map(([k, v]) => [`--${k}`, v])) as CSSProperties;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ ...vars, fontFamily: THEME.fonts.sans }}>{children}</body>
    </html>
  );
}
