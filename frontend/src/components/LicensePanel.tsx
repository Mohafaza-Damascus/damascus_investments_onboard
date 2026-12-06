import { useState } from 'react';
import { X } from 'lucide-react';

const formatDate = (value: string) => new Intl.DateTimeFormat('ar-SY', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
}).format(new Date(`${value}T00:00:00Z`));
const nextDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
};

export type PermitInfo = {
  id: number;
  status: string;
  citizen_name: string;
  type_name: string;
  fee: number;
  issue_date: string;
  expiration_date: string;
  location_text: string;
  notes: string;
};

export default function LicensePanel({ locationId, permit, categoryName, onClose }: {
  locationId: number;
  permit: PermitInfo | null;
  categoryName: string;
  onClose: () => void;
}) {
  const [isClosing, setIsClosing] = useState(false);
  const applicationDate = permit ? nextDate(permit.expiration_date) : null;
  return (
    <aside
      dir="rtl"
      role="dialog"
      aria-label="تفاصيل الموقع"
      onAnimationEnd={(event) => {
        if (isClosing && event.target === event.currentTarget) onClose();
      }}
      className={`license-detail-panel absolute z-20 overflow-y-auto rounded-3xl border border-[#064239]/10 bg-[#fdfbf7] p-6 shadow-2xl${isClosing ? ' is-closing' : ''}`}
    >
      <div className="mb-7 flex items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-sm text-slate-500">{categoryName}</p>
          <h2 className="text-xl font-bold text-slate-800">الموقع #{locationId}</h2>
        </div>
        <button
          type="button"
          onClick={() => setIsClosing(true)}
          disabled={isClosing}
          aria-label="إغلاق تفاصيل الموقع"
          title="إغلاق"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#c8a76a] disabled:cursor-default"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <p className={`mb-7 rounded-xl p-3 text-sm font-bold ${permit ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
        {permit ? 'الموقع مرخّص حالياً' : 'الموقع متاح'}
      </p>
      <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
        {permit ? <>
          <p className="mb-3 text-slate-700">نوع الترخيص الحالي: <strong className="text-slate-900">{permit.type_name}</strong></p>
          <p className="text-slate-700">تاريخ انتهاء الترخيص: <strong className="text-slate-900"><time dateTime={permit.expiration_date}>{formatDate(permit.expiration_date)}</time></strong></p>
          {applicationDate && <p className="mt-3 border-t border-slate-100 pt-3 text-slate-700">يمكن التقديم ابتداءً من: <strong className="text-[#064239]"><time dateTime={applicationDate}>{formatDate(applicationDate)}</time></strong></p>}
        </> : <p className="font-bold text-green-700">التقديم متاح الآن</p>}
      </div>
      <h3 className="mb-3 font-bold text-slate-800">الأوراق المطلوبة</h3>
      <ul className="mb-7 list-inside list-disc space-y-2 text-sm text-slate-700">
        <li>صورة هوية</li>
        <li>لا حكم عليه</li>
      </ul>
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-2 font-bold text-slate-800">تعليمات</h3>
        <p className="text-sm leading-7 text-slate-700">للتقديم على هذا الموقع، يُرجى مراجعة مركز خدمة المواطن الرئيسي.</p>
      </div>
    </aside>
  );
}
