import React from 'react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { BouquetStudio } from '@/components/studio/BouquetStudio';

interface StudioPageProps {
  searchParams: Promise<{
    preset?: string;
    source?: string;
    name?: string;
    seed?: string;
  }>;
}

export default async function StudioPage({ searchParams }: StudioPageProps) {
  const params = await searchParams;
  const isNameInBloom = params.source === 'name-in-bloom' && Boolean(params.name);
  const initialNameInBloom = isNameInBloom
    ? { name: params.name || '', seed: Number.isFinite(Number(params.seed)) ? Number(params.seed) : 0 }
    : undefined;
  const studioKey = isNameInBloom
    ? `nib-${params.name}-${params.seed || '0'}`
    : params.preset || 'default';

  return (
    <div className="min-h-screen bg-[#F8F4EE] paper-grain-surface flex flex-col">
      <SiteHeader activeRoute="studio" />
      <main className="flex-1">
        <BouquetStudio
          key={studioKey}
          initialPresetId={params.preset}
          initialNameInBloom={initialNameInBloom}
        />
      </main>
    </div>
  );
}
