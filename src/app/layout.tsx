import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DS Print Queue",
  description: "Read-only viewer for printing many PDF and Word files from one zip.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
