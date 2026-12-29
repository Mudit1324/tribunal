import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tribunal',
  description: 'TRB-JS-001 hearing',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
