import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KORVA — Gear Up. Push Limits.",
  description: "Performance sports kits, equipment and accessories.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&display=swap" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
