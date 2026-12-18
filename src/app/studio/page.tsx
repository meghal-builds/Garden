import React from 'react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { BouquetStudio } from '@/components/studio/BouquetStudio';

interface StudioPageProps {
  searchParams: Promise<{ preset?: string }>;
}

export default async function StudioPage({ searchParams }: StudioPageProps) {
  const params = await searchParams;
  return (
    <div className="min-h-screen bg-[#F8F4EE] paper-grain-surface flex flex-col">
      <SiteHeader activeRoute="studio" />
      <main className="flex-1">
        <BouquetStudio key={params.preset || 'default'} initialPresetId={params.preset} />
      </main>
    </div>
  );
}
