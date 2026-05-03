import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My Calendar",
  description: "Personal calendar app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-white text-gray-900 antialiased">{children}</body>
    </html>
  );
}
