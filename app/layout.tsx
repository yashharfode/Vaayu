import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VAAYU — AI-Powered Urban Air Quality & Clean-Air Decision Assistant',
  description:
    'Know the Air. Change the Plan. Breathe Smarter. VAAYU turns real-time Indian air-quality data into personalized daily decisions for cleaner, safer urban living.',
  keywords: [
    'VAAYU',
    'Air Quality India',
    'CPCB NAQI',
    'Delhi Smog',
    'Clean Air Decision Assistant',
    'PM2.5 Pollution',
    'Green Commute',
    'Winter Smog Navigation',
  ],
  authors: [{ name: 'VAAYU Climate-Tech AI Team' }],
};

export const viewport: Viewport = {
  themeColor: '#090d16',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}
