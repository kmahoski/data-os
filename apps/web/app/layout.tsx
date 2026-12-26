import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
export const metadata: Metadata = {
  title: "Data OS",
  description:
    "Explore tabular data, compare groups and inspect networks in your browser.",
  icons: { icon: "/mark.svg" },
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
