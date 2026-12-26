import type { Metadata } from 'next';
import { ReactNode } from 'react';
import '../styles/globals.css';

export const metadata: Metadata = {
  // Makes the image URLs absolute. Sites that show link previews need that.
  metadataBase: new URL('https://gh-profile.onrender.com'),
  title: 'gh-profile - GitHub Profile README Generator',
  description:
    'Generate beautiful GitHub profile READMEs with templates, plugins, and real-time preview',
  openGraph: {
    title: 'gh-profile',
    description: 'GitHub Profile README Generator',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-50">{children}</body>
    </html>
  );
}
