import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'QA Platform',
  description: 'Pipes QA Platform — end-to-end quality assurance management',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
