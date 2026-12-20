import Link from 'next/link';
import React from 'react';
import { NameInBloomSection } from '@/components/landing/NameInBloomSection';
import { SpecimenShowcase } from '@/components/landing/SpecimenShowcase';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { BouquetArtworkSvg } from '@/components/studio/BouquetArtworkSvg';
import { REFERENCE_PRESETS } from '@/data/presets';

const CURATED_EDITIONS = [
  REFERENCE_PRESETS[0], // The Garcia Family (Initial Ref 1 & Ref 10)
  REFERENCE_PRESETS[1], // Grandma's Garden (Initial Ref 3 & Ref 9)
  REFERENCE_PRESETS[2], // The Brown Family (Ref 3 Linen)
  REFERENCE_PRESETS[7], // Aubrey Top Border (Ref 16)
];

export default function HomePage() {
  const heroPreset = REFERENCE_PRESETS[0];

  return (
    <div className="min-h-screen bg-[#F8F4EE] paper-grain-surface flex flex-col">
      <SiteHeader activeRoute="home" />

      <main className="flex-1">
        {/* HERO SECTION — Editorial composition grounded in Refs 1, 7 & Initial Ref 1 */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-3 text-[11px] tracking-[0.22em] uppercase text-[#6D7230]">
                <span className="w-8 h-[1px] bg-[#6D7230]" />
                <span>Personalized Botanical Print Studio</span>
              </div>

              <div className="space-y-2">
                <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] text-[#241408] font-normal">
                  Heirloom Floral Art,
                  <span className="block italic text-[#424C38]">Composed by Hand</span>
                </h1>
              </div>

              <p className="text-sm sm:text-base text-[#5C534A] leading-relaxed max-w-lg">
                Arrange vintage ink-hatched blooms, Redouté watercolor plates, and fine-line
                botanical engravings into a balanced family bouquet. Personalize names, paper
                textures, and typography—then export a crisp 3000×4000 print-ready PNG.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/#name-in-bloom"
                  className="px-7 py-3.5 text-xs tracking-[0.18em] uppercase bg-[#241408] text-[#F8F4EE] hover:bg-[#424C38] transition-colors"
                >
                  Try Name in Bloom
                </Link>
                <Link
                  href="/studio"
                  className="px-6 py-3.5 text-xs tracking-[0.18em] uppercase border border-[#241408]/40 text-[#241408] hover:border-[#241408] transition-colors"
                >
                  Create Your Bouquet
                </Link>
              </div>

              <div className="pt-4 border-t border-[#D8CFC2] grid grid-cols-3 gap-4 max-w-md text-xs">
                <div>
                  <div className="font-editorial text-xl text-[#241408]">18</div>
                  <div className="text-[11px] text-[#7A7066]">Botanical Stems</div>
                </div>
                <div>
                  <div className="font-editorial text-xl text-[#241408]">7</div>
                  <div className="text-[11px] text-[#7A7066]">Archival Papers</div>
                </div>
                <div>
                  <div className="font-editorial text-xl text-[#241408]">4K PNG</div>
                  <div className="text-[11px] text-[#7A7066]">Print Export</div>
                </div>
              </div>
            </div>

            {/* Right Framed Artwork Preview (Ref 1 / Initial Ref 1) */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-full max-w-[440px]">
                {/* Subtle sand arch backdrop echoing Ref 1 & Ref 11 */}
                <div className="absolute -inset-4 sm:-inset-6 bg-[#EFE2D9] rounded-t-[240px] border border-[#D8CFC2] -z-10" />
                <div className="bg-[#FAF6F0] p-3 border border-[#C9BBAE]">
                  <div className="aspect-[3/4] w-full overflow-hidden border border-[#E2D9CC]">
                    <BouquetArtworkSvg
                      config={heroPreset.config}
                      className="w-full h-full block"
                      instanceId="landing-hero"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* NAME IN BLOOM — Signature Alphabet-Based Bouquet Generator */}
        <NameInBloomSection />

        {/* ARCHED ATELIER PILLARS — Directly modeled on Ref 11 ("Our Services") */}
        <section className="bg-[#EFE2D9] border-t border-[#D8CFC2] py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
            <div className="text-center max-w-xl mx-auto mb-12">
              <p className="text-[10px] tracking-[0.24em] uppercase text-[#7A7066] mb-2">
                Crafted Like A Printmaking Studio
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#241408] font-normal">
                The Atelier Process
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: 'Interactive Stem Arranging',
                  body: 'Select individual flowers and greenery, then drag, rotate, resize, and layer every stem directly on the canvas.',
                  preset: REFERENCE_PRESETS[3], // Maria's Ivory Ribbon
                },
                {
                  title: 'Personalized Typography',
                  body: 'Choose calligraphy scripts, tracked classical serifs, or typewriter lists with pipe, middot, hyphen, or top-border frames.',
                  preset: REFERENCE_PRESETS[1], // Grandma's Garden
                },
                {
                  title: 'Archival Paper & Export',
                  body: 'Preview on blush ivory, woven linen, or deckled tea-stained parchment, then export identical 1500×2000 or 3000×4000 PNGs.',
                  preset: REFERENCE_PRESETS[4], // Fine-Line Engraving
                },
              ].map((card) => (
                <div key={card.title} className="flex flex-col items-center h-full">
                  {/* Arched Frame */}
                  <div className="w-full max-w-[300px] aspect-[4/4.3] rounded-t-[160px] overflow-hidden border border-[#241408]/35 bg-[#FAF6F0] p-2 shrink-0">
                    <div className="w-full h-full rounded-t-[150px] overflow-hidden">
                      <BouquetArtworkSvg
                        config={card.preset.config}
                        className="w-full h-full block"
                        instanceId={`pillar-${card.preset.id}`}
                      />
                    </div>
                  </div>
                  {/* Clean Rectangular Text Block (Ref 11) */}
                  <div className="w-full max-w-[300px] flex-1 flex flex-col justify-between bg-[#E6CCBB]/65 border-x border-b border-[#241408]/20 px-6 py-6 text-center space-y-2.5">
                    <div className="space-y-2">
                      <h3 className="font-editorial text-xl text-[#241408] font-semibold">
                        {card.title}
                      </h3>
                      <p className="text-xs text-[#45423E] leading-relaxed">{card.body}</p>
                    </div>
                    <div className="pt-2">
                      <Link
                        href={`/studio?preset=${card.preset.id}`}
                        className="text-[10px] tracking-[0.2em] uppercase text-[#241408] underline underline-offset-4 hover:text-[#424C38]"
                      >
                        Open Edition
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* INDIVIDUAL SPECIMEN PLATES (Initial Ref 2 Redouté Showcase) */}
        <SpecimenShowcase />

        {/* CURATED REFERENCE EDITIONS GALLERY STRIP (Ref 11 "See What's Popular" on #E6CCBB) */}
        <section id="editions" className="bg-[#E6CCBB] py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
            <div className="text-center max-w-xl mx-auto mb-12">
              <p className="text-[10px] tracking-[0.24em] uppercase text-[#5C4E42] mb-2">
                Curated From Our Botanical Archive
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#241408] font-normal">
                Signature Reference Editions
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CURATED_EDITIONS.map((edition) => (
                <Link
                  key={edition.id}
                  href={`/studio?preset=${edition.id}`}
                  className="group bg-[#FAF6F0] border border-[#241408]/20 p-3 flex flex-col hover:border-[#241408] transition-colors"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden border border-[#E2D9CC]">
                    <BouquetArtworkSvg
                      config={edition.config}
                      className="w-full h-full block"
                      instanceId={`edition-${edition.id}`}
                    />
                  </div>
                  <div className="pt-3 pb-1 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-editorial text-base text-[#241408] font-semibold truncate">
                        {edition.label}
                      </div>
                      <div className="text-[10px] tracking-[0.12em] uppercase text-[#7A7066] truncate">
                        {edition.referenceSource}
                      </div>
                    </div>
                    <span className="text-[10px] tracking-[0.14em] uppercase text-[#424C38] group-hover:underline shrink-0 whitespace-nowrap">
                      Customize →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL ARCHED STUDIO CTA (Ref 11 bottom callout) */}
        <section className="bg-[#EFE2D9] py-16 sm:py-20">
          <div className="max-w-3xl mx-auto px-5 text-center">
            <div className="bg-[#E6CCBB]/55 border border-[#D4C3B4] rounded-t-[220px] px-8 py-14 space-y-5">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#6B6258]">
                Ready To Begin
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#241408] font-normal">
                Design Your Personalized Bouquet Print
              </h2>
              <p className="text-sm text-[#5C534A] max-w-md mx-auto leading-relaxed">
                Start from any reference edition or build your own arrangement stem by stem with
                instant live preview and high-resolution PNG download.
              </p>
              <div className="pt-2">
                <Link
                  href="/studio"
                  className="inline-block px-8 py-3.5 text-xs tracking-[0.18em] uppercase bg-[#241408] text-[#F8F4EE] hover:bg-[#424C38] transition-colors"
                >
                  Open Bouquet Studio
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* EDITORIAL FOOTER */}
      <footer className="bg-[#F4ECE1] border-t border-[#D8CFC2] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6258]">
          <div>
            <span className="font-editorial text-xl text-[#241408]">herbarium.</span>
            <span className="ml-3 text-[11px]">Vintage Botanical Bouquet Studio</span>
          </div>
          <div className="flex items-center gap-6 text-[11px] tracking-[0.14em] uppercase">
            <Link href="/" className="hover:text-[#241408]">
              Atelier
            </Link>
            <Link href="/#specimens" className="hover:text-[#241408]">
              Specimens
            </Link>
            <Link href="/studio" className="hover:text-[#241408]">
              Studio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
