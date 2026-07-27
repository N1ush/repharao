import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VoiceQR",
  description: "QR-Codes erstellen und Sprachnachrichten empfangen",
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
