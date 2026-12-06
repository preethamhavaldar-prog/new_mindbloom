import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MindBloom — Your sanctuary to reflect and grow",
  description: "A calm, glassmorphic personal wellbeing platform for mood reflection, Mind Garden growth, Little Wins, music, and letters to your future self."
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#101323"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" style={{ colorScheme: "dark", background: "#101323" }}>
      <body>{children}</body>
    </html>
  );
}
