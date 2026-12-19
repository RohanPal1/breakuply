import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Breakuply — Heal, Connect, and Begin Again',
  description:
    'A safe, experience-based community to connect with people who understand what you are going through.',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} min-h-screen overflow-x-hidden bg-gradient-to-br from-[#FAF8F5] via-[#F3EEF9] to-[#EEF5EE] text-[#2D2A32] antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
