import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mealana Admin - 食材管理",
  description: "食材データの管理画面",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}

