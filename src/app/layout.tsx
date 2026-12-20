import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EV Cyber Academy — Practical Cybersecurity Career Strategy',
  description:
    'Book a practical cybersecurity career strategy assessment with Vimal — Offensive Security Engineer & Offensive Labs Builder.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#111315] antialiased">
        {children}
      </body>
    </html>
  );
}
