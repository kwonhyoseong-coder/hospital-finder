import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "병원찾아줘",
  description: "내 주변에서 지금 진료 가능한 병원을 찾아보세요.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
