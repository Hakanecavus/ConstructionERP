import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'İnşaat ERP SaaS - Şantiye, Beton Fişleri ve Stok Yönetimi',
  description: 'İnşaat firmaları için multi-tenant şantiye, beton döküm fişleri, günlük rapor ve stok/hakediş yönetim platformu.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className="font-sans antialiased bg-slate-900 text-slate-100 min-h-screen" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
