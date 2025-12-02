import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "POS Project System",
  description: "Manajemen project mirip POS untuk procurement",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">{children}</body>
    </html>
  );
}
