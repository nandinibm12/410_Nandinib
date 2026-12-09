import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stargazer",
  description: "An animated bouquet of pink Stargazer lilies.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
