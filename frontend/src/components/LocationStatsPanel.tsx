'use client';

import { useEffect, useState } from 'react';

type Counts = { total: number; occupied: number; available: number };
type Area = Counts & { id: number; name: string };
type Stats = Counts & { areas: Area[] };

export default function LocationStatsPanel({
  category,
  onAreaChange,
}: {
  category: { slug: string; name: string };
  onAreaChange: (areaId: string) => void;
}) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [areaId, setAreaId] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    fetch(`${basePath}/api/location-stats?category=${category.slug}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data: Stats) => { setStats(data); setError(false); })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [category.slug]);

  const counts = stats?.areas.find((area) => String(area.id) === areaId) || stats;
  const availablePercent = counts?.total ? Math.round(counts.available / counts.total * 100) : 0;

  return (
    <aside dir="rtl" aria-label="إحصائيات المواقع" className="location-stats-panel absolute right-4 top-24 z-10 w-80 max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl border border-[#064239]/10 bg-[#fdfbf7]/95 p-5 shadow-xl backdrop-blur">
      <div className="mb-5">
        <p className="mb-1 text-xs font-bold text-[#a58b5c]">{category.name}</p>
        <h2 className="text-xl font-bold text-[#064239]">إحصائيات المواقع</h2>
        <p className="mt-1 text-xs text-slate-500">حالة المواقع في المنطقة المحددة</p>
      </div>
      <label className="mb-5 block text-sm font-medium text-[#193b35]">
        <span className="mb-2 block">المنطقة الإدارية</span>
        <select
          value={areaId}
          disabled={!stats}
          onChange={(event) => {
            setAreaId(event.target.value);
            onAreaChange(event.target.value);
          }}
          className="w-full rounded-xl border border-[#064239]/15 bg-white px-3 py-2.5 text-sm outline-[#c8a76a] disabled:opacity-60"
        >
          <option value="">كل المناطق</option>
          {stats?.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}
        </select>
      </label>
      {error ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">تعذّر تحميل الإحصائيات.</p> : (
        <div className="space-y-3" aria-live="polite">
          <div className="rounded-2xl border border-[#064239]/10 bg-white p-4 text-center">
            <p className="mb-3 text-xs font-medium text-slate-500">{areaId ? 'توزيع المواقع في المنطقة' : 'توزيع المواقع في جميع المناطق'}</p>
            <div
              role="img"
              aria-label={`إجمالي ${counts?.total ?? 0} موقع، ${counts?.available ?? 0} متاح و${counts?.occupied ?? 0} مشغول`}
              className="relative mx-auto flex h-40 w-40 items-center justify-center rounded-full"
              style={{ background: counts?.total ? `conic-gradient(#15803d 0 ${availablePercent}%, #b91c1c ${availablePercent}% 100%)` : '#e2e8f0' }}
            >
              <div className="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-white shadow-inner">
                <strong className="text-4xl leading-none text-[#064239] tabular-nums">{counts?.total ?? '—'}</strong>
                <span className="mt-1 text-xs text-slate-500">إجمالي المواقع</span>
              </div>
            </div>
            <p className="mt-3 text-sm font-bold text-[#064239]">{counts ? `${availablePercent}% متاحة` : 'جارٍ تحميل الإحصائيات'}</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-red-100 bg-red-50 p-3.5 text-red-800">
              <span className="flex items-center gap-2 text-sm font-medium"><i className="h-2.5 w-2.5 rounded-full bg-red-600" />المشغولة</span>
              <strong className="mt-2 block text-2xl tabular-nums">{counts?.occupied ?? '—'}</strong>
            </div>
            <div className="rounded-2xl border border-green-100 bg-green-50 p-3.5 text-green-800">
              <span className="flex items-center gap-2 text-sm font-medium"><i className="h-2.5 w-2.5 rounded-full bg-green-600" />المتاحة</span>
              <strong className="mt-2 block text-2xl tabular-nums">{counts?.available ?? '—'}</strong>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
