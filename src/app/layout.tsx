import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Liverary - 図書館の近くに住もう",
  description: "図書館の近くの賃貸物件を探せるサービス",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <header className="bg-[#1B4332] text-white px-6 py-3 flex items-center gap-3 shrink-0">
          <h1 className="text-xl font-bold tracking-wide">Liverary</h1>
          <span className="text-sm text-[#F5F1EB]/80 hidden sm:inline">
            図書館の近くに住もう
          </span>
        </header>
        {children}
      </body>
    </html>
  );
}
