'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, RefreshCw, Sparkles } from 'lucide-react';
import { BouquetArtworkSvg } from '@/components/studio/BouquetArtworkSvg';
import {
  generateNameBouquet,
  NAME_IN_BLOOM_STORAGE_KEY,
} from '@/lib/nameInBloom';

const SAMPLE_NAMES = ['MEGHAL', 'ANNA', 'OLIVIA', 'ALEXANDER', 'EMMA', 'SOPHIA'];

export const NameInBloomSection: React.FC = () => {
  const router = useRouter();
  const [nameInput, setNameInput] = useState('MEGHAL');
  const [activeName, setActiveName] = useState('MEGHAL');
  const [variationSeed, setVariationSeed] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const result = useMemo(
    () => generateNameBouquet(activeName, variationSeed),
    [activeName, variationSeed]
  );

  const handleGenerate = (e?: React.FormEvent) => {
    e?.preventDefault();
    const attempt = generateNameBouquet(nameInput, 0);
    if (!attempt.ok) {
      setErrorMsg(attempt.error);
      return;
    }
    setErrorMsg(null);
    setActiveName(nameInput);
    setVariationSeed(0);
  };

  const handleSampleClick = (sample: string) => {
    setNameInput(sample);
    setActiveName(sample);
    setVariationSeed(0);
    setErrorMsg(null);
  };

  const handleAnotherVersion = () => {
    const attempt = generateNameBouquet(nameInput, variationSeed + 1);
    if (!attempt.ok) {
      setErrorMsg(attempt.error);
      return;
    }
    setErrorMsg(null);
    setActiveName(nameInput);
    setVariationSeed((s) => s + 1);
  };

  const handleCustomizeInStudio = () => {
    if (!result.ok) return;
    try {
      window.sessionStorage.setItem(
        NAME_IN_BLOOM_STORAGE_KEY,
        JSON.stringify(result.config)
      );
    } catch {
      // Ignore storage error; fallback query param handles generation
    }
    const encoded = encodeURIComponent(result.displayName);
    router.push(`/studio?source=name-in-bloom&name=${encoded}&seed=${result.variationSeed}`);
  };

  return (
    <section
      id="name-in-bloom"
      className="bg-[#F9EFE5] border-y border-[#D8CFC2] py-16 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Name Input, Botanical Letter Breakdown & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="inline-flex items-center gap-3 text-[11px] tracking-[0.22em] uppercase text-[#6D7230] mb-2">
                <span className="w-7 h-[1px] bg-[#6D7230]" />
                <span>Name in Bloom</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[44px] leading-[1.1] text-[#241408] font-normal">
                Your Name, Your Flowers.
              </h2>
              <p className="text-sm sm:text-base text-[#5C534A] mt-3 max-w-lg leading-relaxed">
                Every letter tells a story. Discover the bouquet hidden in your name.
              </p>
            </div>

            {/* Name Input & Generate Form */}
            <form onSubmit={handleGenerate} className="space-y-3">
              <label
                htmlFor="name-in-bloom-input"
                className="text-[11px] tracking-[0.18em] uppercase text-[#6B6258] block"
              >
                Enter a Name
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="name-in-bloom-input"
                  name="bloomName"
                  type="text"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  maxLength={36}
                  placeholder="Enter a name (e.g. Meghal, Élodie, Anne-Marie)"
                  className="flex-1 px-4 py-3 text-sm border border-[#C9BBAE] bg-[#FAF6F0] text-[#241408] placeholder:text-[#8E8276] focus:outline-none focus:border-[#241408]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs tracking-[0.16em] uppercase bg-[#241408] text-[#F8F4EE] hover:bg-[#424C38] transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate My Bouquet</span>
                </button>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs text-[#9A3328] bg-[#FAF2EE] border border-[#9A3328]/35 px-3 py-2"
                >
                  {errorMsg}
                </p>
              )}
            </form>

            {/* Quick Sample Name Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] tracking-[0.18em] uppercase text-[#7A7066] mr-1">
                Try:
              </span>
              {SAMPLE_NAMES.map((sample) => {
                const isSelected = result.ok && result.normalizedLetters === sample;
                return (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => handleSampleClick(sample)}
                    className={`px-2.5 py-1 text-[11px] tracking-[0.14em] uppercase border transition-colors ${
                      isSelected
                        ? 'border-[#241408] bg-[#EFE2D9] text-[#241408] font-medium'
                        : 'border-[#D8CFC2] bg-[#FAF6F0] text-[#5C534A] hover:border-[#241408]'
                    }`}
                  >
                    {sample}
                  </button>
                );
              })}
            </div>

            {/* Letter-by-Letter Botanical Key */}
            {result.ok && (
              <div className="border border-[#D8CFC2] bg-[#FAF6F0] p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E6DDD0]">
                  <div>
                    <span className="text-[10px] tracking-[0.18em] uppercase text-[#6D7230] block">
                      Botanical Composition for &ldquo;{result.displayName}&rdquo;
                    </span>
                    <span className="text-xs text-[#5C534A]">
                      {result.breakdown.length} flower
                      {result.breakdown.length === 1 ? '' : 's'} ·{' '}
                      {result.greeneryNames.join(' & ')} · {result.ribbonLabel}
                    </span>
                  </div>
                  <span className="text-[10px] tracking-[0.14em] uppercase text-[#7A7066] border border-[#D8CFC2] px-2 py-0.5">
                    Version {result.variationSeed + 1}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                  {result.breakdown.map((item) => (
                    <div
                      key={`${item.index}-${item.rawLetter}`}
                      className="flex items-center gap-2.5 border border-[#E6DDD0] bg-[#FDFBF7] px-2.5 py-2"
                    >
                      <span className="font-editorial text-lg font-semibold text-[#241408] w-5 text-center shrink-0">
                        {item.rawLetter}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-[#241408]/25 shrink-0"
                        style={{ backgroundColor: item.entry.colorHex }}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-[#241408] truncate">
                          {item.entry.speciesLabel}
                          {item.isRepeat ? ' · Bud' : ''}
                        </div>
                        <div className="text-[10px] text-[#7A7066] truncate">
                          {item.entry.colorName}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Variation & Studio Handoff Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handleAnotherVersion}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs tracking-[0.14em] uppercase border border-[#241408] bg-[#FAF6F0] text-[#241408] hover:bg-[#EFE2D9] transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Generate Another Version</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCustomizeInStudio}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs tracking-[0.14em] uppercase bg-[#424C38] text-[#F8F4EE] hover:bg-[#241408] transition-colors"
                  >
                    <span>Customize My Bouquet</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Generated Artwork Preview */}
          <div className="lg:col-span-6 flex justify-center">
            {result.ok && (
              <div className="w-full max-w-[440px]">
                <div className="bg-[#FAF6F0] p-3 border border-[#C9BBAE]">
                  <div className="aspect-[3/4] w-full overflow-hidden border border-[#E2D9CC]">
                    <BouquetArtworkSvg
                      config={result.config}
                      className="w-full h-full block"
                      instanceId={`landing-nib-${result.normalizedLetters}-${result.variationSeed}`}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
