import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "statroom",
  description: "Creator <> Brand onboarding MVP",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
