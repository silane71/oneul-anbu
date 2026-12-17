import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "오늘안부",
  description: "혼자 사는 분들의 하루 안부를 버튼 한 번으로 확인하는 서비스",
};

// 휴대폰에서 화면 폭에 맞춰 보이도록 설정
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
