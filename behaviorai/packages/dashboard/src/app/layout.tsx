import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BehaviorAI Dashboard",
  description: "Session replay and behavioral analytics dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
