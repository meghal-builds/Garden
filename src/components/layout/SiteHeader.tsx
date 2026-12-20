import Link from 'next/link';
import React from 'react';

interface SiteHeaderProps {
  activeRoute?: 'home' | 'studio';
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ activeRoute = 'home' }) => {
  return (
    <header className="w-full bg-[#F8F4EE] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-[72px] flex items-center justify-between">
        {/* Left Navigation Links (Ref 1 & Ref 11 rhythm) */}
        <nav className="hidden md:flex items-center gap-7 text-xs tracking-[0.16em] uppercase text-[#45423E]">
          <Link
            href="/"
            className={`hover:text-[#241408] transition-colors ${
              activeRoute === 'home' ? 'text-[#241408] underline underline-offset-4' : ''
            }`}
          >
            Atelier
          </Link>
          <Link href="/#name-in-bloom" className="hover:text-[#241408] transition-colors">
            Name in Bloom
          </Link>
          <Link href="/#specimens" className="hover:text-[#241408] transition-colors">
            Specimens
          </Link>
          <Link href="/#editions" className="hover:text-[#241408] transition-colors">
            Editions
          </Link>
        </nav>

        {/* Centered Editorial Serif Brand Mark (Ref 1 flowerdose. / Ref 11 FLEUR) */}
        <Link
          href="/"
          className="font-editorial text-2xl sm:text-[28px] tracking-tight text-[#241408] font-normal"
        >
          herbarium<span className="text-[#6D7230]">.</span>
        </Link>

        {/* Right Actions */}
        <div className="flex items-center gap-5">
          <Link
            href="/studio"
            className={`hidden sm:inline-block text-xs tracking-[0.16em] uppercase hover:text-[#241408] transition-colors ${
              activeRoute === 'studio' ? 'text-[#241408] underline underline-offset-4' : 'text-[#45423E]'
            }`}
          >
            Studio
          </Link>
          <Link
            href="/studio"
            className="px-4 py-2 text-[11px] tracking-[0.18em] uppercase bg-[#241408] text-[#F8F4EE] hover:bg-[#424C38] transition-colors"
          >
            Create Bouquet
          </Link>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="h-[1px] w-full bg-[#241408]/20" />
      </div>
    </header>
  );
};
