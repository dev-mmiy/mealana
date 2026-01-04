import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mealana - 食事栄養成分分析",
  description: "食事の写真から食材を判定し、栄養成分を計算するアプリ",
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

