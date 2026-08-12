import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AE Editing Agent | Advisors Excel Compliance & Copyediting Tool",
  description:
    "AI-powered copyediting and compliance review agent for Advisors Excel. Apply AP Style, AE Brand Standards, and flag regulatory compliance issues in one pass.",
  keywords: ["Advisors Excel", "compliance review", "copyediting", "AP Style", "financial compliance"],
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
