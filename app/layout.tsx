import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "MCG Global — Logistics & Trading",
  description:
    "MCG Global: a scalable platform connecting importers, suppliers, drivers, and warehouse owners.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-brand-navy text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
