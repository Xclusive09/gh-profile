import type { Metadata } from 'next';
import { ReactNode } from 'react';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'gh-profile - GitHub Profile README Generator',
  description:
    'Generate beautiful GitHub profile READMEs with templates, plugins, and real-time preview',
  openGraph: {
    title: 'gh-profile',
    description: 'GitHub Profile README Generator',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-50">{children}</body>
    </html>
  );
}
