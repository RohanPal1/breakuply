import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Breakuply — Heal, Connect, and Begin Again',
  description:
    'A safe, experience-based community to connect with people who understand what you are going through.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} overflow-x-hidden bg-[#FAF8F5] text-[#2D2A32] antialiased`}>
        {children}
      </body>
    </html>
  );
}
