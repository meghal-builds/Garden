import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Herbarium Atelier — Personalized Botanical Bouquet Studio',
  description:
    'Create heirloom personalized botanical flower bouquet artwork in vintage ink-hatched, Redouté watercolor, and fine-line engraving styles.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8F4EE] text-[#45423E] selection:bg-[#E6CCBB] selection:text-[#241408]">
        {children}
      </body>
    </html>
  );
}
