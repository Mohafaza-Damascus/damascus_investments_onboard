'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

type Counts = { total: number; occupied: number; available: number };
type Area = Counts & { id: number; name: string };
type Stats = Counts & { areas: Area[] };

function useCountUp(target: number | undefined): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (target === undefined) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reducedMotion ? 0 : 1000;
    const startTime = performance.now();
    let frame = 0;

    const animate = (now: number) => {
      const progress = duration === 0 ? 1 : Math.min((now - startTime) / duration, 1);
      const easedProgress = 1 - (1 - progress) ** 3;
      setValue(Math.round(target * easedProgress));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
}

export default function LocationStatsPanel({
  category,
  onAreaChange,
  onClose,
}: {
  category: { slug: string; name: string };
  onAreaChange: (areaId: string) => void;
  onClose: () => void;
}) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [areaId, setAreaId] = useState('');
  const [error, setError] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isAreaMenuOpen, setIsAreaMenuOpen] = useState(false);
  const [activeAreaIndex, setActiveAreaIndex] = useState(0);
  const areaMenuRef = useRef<HTMLDivElement>(null);
  const areaTriggerRef = useRef<HTMLButtonElement>(null);
  const areaOptionRefs = useRef<Array<HTMLButtonElement | null>>([]);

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
  const animatedTotal = useCountUp(counts?.total);
  const animatedAvailable = useCountUp(counts?.available);
  const animatedOccupied = useCountUp(counts?.occupied);
  const animatedPercent = useCountUp(counts ? availablePercent : undefined);
  const ringCircumference = 2 * Math.PI * 42;
  const availableArc = ringCircumference * animatedPercent / 100;
  const areaOptions = [
    { id: '', name: 'كل المناطق' },
    ...(stats?.areas.map((area) => ({ id: String(area.id), name: area.name })) || []),
  ];
  const selectedAreaIndex = Math.max(0, areaOptions.findIndex((option) => option.id === areaId));

  useEffect(() => {
    if (!isAreaMenuOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !areaMenuRef.current?.contains(event.target)) {
        setIsAreaMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isAreaMenuOpen]);

  useEffect(() => {
    if (isAreaMenuOpen) areaOptionRefs.current[activeAreaIndex]?.focus();
  }, [activeAreaIndex, isAreaMenuOpen]);

  function selectArea(option: (typeof areaOptions)[number]) {
    setAreaId(option.id);
    onAreaChange(option.id);
    setIsAreaMenuOpen(false);
    areaTriggerRef.current?.focus();
  }

  return (
    <aside
      dir="rtl"
      aria-label="إحصائيات المواقع"
      onAnimationEnd={(event) => {
        if (isClosing && event.target === event.currentTarget) onClose();
      }}
      className={`location-stats-panel absolute right-4 top-24 z-10 w-[22rem] max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl border border-[#064239]/10 bg-[#fdfbf7] p-5 shadow-xl${isClosing ? ' is-closing' : ''}`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-bold text-[#a58b5c]">{category.name}</p>
          <h2 className="text-xl font-bold text-[#064239]">إحصائيات المواقع</h2>
          <p className="mt-1 text-xs text-slate-500">حالة المواقع في المنطقة المحددة</p>
        </div>
        <button
          type="button"
          onClick={() => setIsClosing(true)}
          disabled={isClosing}
          aria-label="إغلاق إحصائيات المواقع"
          title="إغلاق"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#c8a76a] disabled:cursor-default"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="mb-5 text-sm font-medium text-[#193b35]">
        <span id="area-select-label" className="mb-2 block">المنطقة الإدارية</span>
        <div ref={areaMenuRef} className="relative">
          <button
            ref={areaTriggerRef}
            type="button"
            aria-labelledby="area-select-label area-select-value"
            aria-haspopup="listbox"
            aria-expanded={isAreaMenuOpen}
            aria-controls="location-area-options"
            disabled={!stats}
            onClick={() => {
              if (!isAreaMenuOpen) setActiveAreaIndex(selectedAreaIndex);
              setIsAreaMenuOpen((open) => !open);
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                setActiveAreaIndex(selectedAreaIndex);
                setIsAreaMenuOpen(true);
              } else if (event.key === 'Escape') {
                setIsAreaMenuOpen(false);
              }
            }}
            className="relative w-full rounded-xl border border-[#064239]/15 bg-white py-2.5 pl-3 pr-10 text-right text-sm text-[#193b35] shadow-sm outline-none transition hover:border-[#c8a76a] focus-visible:ring-2 focus-visible:ring-[#c8a76a]/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span id="area-select-value">{areaOptions[selectedAreaIndex]?.name}</span>
            <ChevronDown
              className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#064239] transition-transform ${isAreaMenuOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          {isAreaMenuOpen && (
            <div
              id="location-area-options"
              role="listbox"
              aria-labelledby="area-select-label"
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault();
                  const direction = event.key === 'ArrowDown' ? 1 : -1;
                  setActiveAreaIndex((index) => (index + direction + areaOptions.length) % areaOptions.length);
                } else if (event.key === 'Home' || event.key === 'End') {
                  event.preventDefault();
                  setActiveAreaIndex(event.key === 'Home' ? 0 : areaOptions.length - 1);
                } else if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  const option = areaOptions[activeAreaIndex];
                  if (option) selectArea(option);
                } else if (event.key === 'Escape') {
                  event.preventDefault();
                  setIsAreaMenuOpen(false);
                  areaTriggerRef.current?.focus();
                } else if (event.key === 'Tab') {
                  setIsAreaMenuOpen(false);
                }
              }}
              className="location-area-options absolute right-0 z-30 mt-2 max-h-60 w-full overflow-y-auto rounded-xl border border-[#064239]/10 bg-white p-1.5 shadow-xl"
            >
              {areaOptions.map((option, index) => {
                const isSelected = option.id === areaId;
                return (
                  <button
                    key={option.id || 'all'}
                    ref={(element) => { areaOptionRefs.current[index] = element; }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={index === activeAreaIndex ? 0 : -1}
                    onFocus={() => setActiveAreaIndex(index)}
                    onClick={() => selectArea(option)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-right text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#c8a76a] ${
                      isSelected
                        ? 'bg-[#f3eddf] font-bold text-[#064239]'
                        : 'text-slate-700 hover:bg-[#f8f4f0] hover:text-[#064239]'
                    }`}
                  >
                    <span>{option.name}</span>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-[#15803d]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {error ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">تعذّر تحميل الإحصائيات.</p> : (
        <div className="space-y-3" aria-live="polite">
          <div className="rounded-2xl border border-[#064239]/10 bg-white p-4 text-center">
            <p className="mb-3 text-xs font-medium text-slate-500">{areaId ? 'توزيع المواقع في المنطقة' : 'توزيع المواقع في جميع المناطق'}</p>
            <div
              role="img"
              aria-label={`إجمالي ${counts?.total ?? 0} موقع، ${counts?.available ?? 0} متاح و${counts?.occupied ?? 0} مشغول`}
              className="relative mx-auto flex h-40 w-40 items-center justify-center rounded-full"
            >
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={counts?.total ? '#b91c1c' : '#e2e8f0'}
                  strokeWidth="10"
                />
                {counts?.total ? (
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#15803d"
                    strokeWidth="10"
                    strokeLinecap={animatedPercent > 0 ? 'round' : 'butt'}
                    strokeDasharray={`${availableArc} ${ringCircumference}`}
                  />
                ) : null}
              </svg>
              <div className="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-white shadow-inner">
                <strong className="text-4xl leading-none text-[#064239] tabular-nums">{animatedTotal}</strong>
                <span className="mt-1 text-xs text-slate-500">إجمالي المواقع</span>
              </div>
            </div>
            <p className="mt-3 text-sm font-bold text-[#064239]">{animatedPercent}% متاحة</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-red-100 bg-red-50 p-3.5 text-red-800">
              <span className="flex items-center gap-2 text-sm font-medium"><i className="h-2.5 w-2.5 rounded-full bg-red-600" />المشغولة</span>
              <strong className="mt-2 block text-2xl tabular-nums">{animatedOccupied}</strong>
            </div>
            <div className="rounded-2xl border border-green-100 bg-green-50 p-3.5 text-green-800">
              <span className="flex items-center gap-2 text-sm font-medium"><i className="h-2.5 w-2.5 rounded-full bg-green-600" />المتاحة</span>
              <strong className="mt-2 block text-2xl tabular-nums">{animatedAvailable}</strong>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
