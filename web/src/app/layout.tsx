export const metadata = {
  title: 'Dev Flow',
  description: 'AI-driven R&D workflow orchestration platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
