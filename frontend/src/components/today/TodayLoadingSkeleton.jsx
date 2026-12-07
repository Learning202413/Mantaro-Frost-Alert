import React from 'react';

export default function TodayLoadingSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-6 skeleton-pulse" aria-label="Cargando pronóstico de hoy">
      <div className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-line">
          <div className="space-y-2">
            <div className="h-4 w-28 bg-brand-soft rounded-lg" />
            <div className="h-7 w-40 bg-brand-soft rounded-lg" />
          </div>
          <div className="h-7 w-48 bg-brand-soft rounded-full" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-[1.2fr_1fr_1fr] gap-4">
          <div className="col-span-2 sm:col-span-1 space-y-2">
            <div className="h-4 w-28 bg-brand-soft rounded-lg" />
            <div className="h-12 w-36 bg-brand-soft rounded-lg" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-24 bg-brand-soft rounded-lg" />
            <div className="h-7 w-28 bg-brand-soft rounded-lg" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-32 bg-brand-soft rounded-lg" />
            <div className="h-7 w-24 bg-brand-soft rounded-lg" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-3">
          <div className="h-6 w-48 bg-brand-soft rounded-lg" />
          <div className="h-11 w-full bg-brand-soft rounded-lg" />
          <div className="h-11 w-full bg-brand-soft rounded-lg" />
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 sm:p-6 space-y-3">
          <div className="h-6 w-48 bg-brand-soft rounded-lg" />
          <div className="h-11 w-full bg-brand-soft rounded-lg" />
          <div className="h-11 w-full bg-brand-soft rounded-lg" />
          <div className="h-11 w-full bg-brand-soft rounded-lg" />
        </div>
      </div>
    </div>
  );
}
