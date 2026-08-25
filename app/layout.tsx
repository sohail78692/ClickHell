import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CRTOverlay } from '@/components/layout/CRTOverlay';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'ClickHell — The Website That Doesn’t Want You to Win',
  description:
    'ClickHell is a browser game where the interface itself becomes the enemy. Can you survive the buttons that run away, fake popups, and sabotage?',
  keywords: ['game', 'browser game', 'clicker', 'glitch ui', 'puzzle', 'troll game', 'clickhell'],
  authors: [{ name: 'ClickHell Systems' }],
  openGraph: {
    title: 'ClickHell — The Website That Doesn’t Want You to Win',
    description:
      'Can you survive the interface? 100% frontend browser puzzle game where buttons dodge you and forms lie.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#090a0f] text-gray-100 selection:bg-red-600 selection:text-white">
        <CRTOverlay />
        <Navbar />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
