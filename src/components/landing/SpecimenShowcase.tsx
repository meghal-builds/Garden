'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { BotanicalAsset } from '@/components/botanical/BotanicalAsset';
import { BOTANICAL_CATALOG } from '@/data/botanicalCatalog';
import { IllustrationStyle } from '@/types/bouquet';

const FEATURED_SPECIES = BOTANICAL_CATALOG.slice(0, 8);

export const SpecimenShowcase: React.FC = () => {
  const [mode, setMode] = useState<IllustrationStyle>('watercolor');

  return (
    <section id="specimens" className="bg-[#F9EFE5] border-y border-[#D8CFC2] py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#7A7066] mb-2">
              Herbal Archive Plates
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#241408] font-normal">
              Individual Botanical Specimens
            </h2>
            <p className="text-sm text-[#5C534A] mt-2 max-w-xl leading-relaxed">
              Every stem is vector-illustrated with delicate botanical veining, stippled pollen discs,
              and multi-stop tonal shading—adaptable across three archival rendering styles.
            </p>
          </div>

          <div className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex self-start border border-[#241408]/30 bg-[#FAF6F0]">
            {(
              [
                { id: 'watercolor', label: 'Watercolor Plate' },
                { id: 'ink-hatched', label: 'Ink & Hatching' },
                { id: 'monochrome', label: 'Fine Engraving' },
              ] as { id: IllustrationStyle; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`px-2.5 sm:px-3.5 py-2 text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.14em] uppercase transition-colors text-center ${
                  mode === opt.id
                    ? 'bg-[#241408] text-[#F8F4EE]'
                    : 'text-[#5C534A] hover:text-[#241408]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-6">
          {FEATURED_SPECIES.map((sp) => (
            <div
              key={sp.id}
              className="border border-[#D8CFC2] bg-[#FCF8F2] p-4 flex flex-col items-center text-center"
            >
              <div className="w-full aspect-[4/5] flex items-center justify-center overflow-hidden">
                <svg viewBox="-90 -105 180 265" className="w-full h-full">
                  <BotanicalAsset uid={`home-spec-${sp.id}`} speciesId={sp.id} mode={mode} />
                </svg>
              </div>
              <div className="w-full pt-3 mt-2 border-t border-[#E6DDD0]">
                <h3 className="font-editorial text-lg text-[#241408] font-semibold">{sp.name}</h3>
                <p className="text-xs italic text-[#7A7066] font-editorial">{sp.latinName}</p>
                {sp.birthMonth && (
                  <p className="text-[10px] tracking-[0.16em] uppercase text-[#6D7230] mt-1">
                    {sp.birthMonth} Birth Flower
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/studio"
            className="inline-block px-7 py-3 text-xs tracking-[0.18em] uppercase border border-[#241408] text-[#241408] hover:bg-[#241408] hover:text-[#F8F4EE] transition-colors"
          >
            Explore All 18 Botanical Stems in Studio
          </Link>
        </div>
      </div>
    </section>
  );
};
