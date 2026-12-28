export function formatMoneyFromLakhs(lakhs, unit = 'lakhs') {
  if (lakhs === null || lakhs === undefined || Number.isNaN(lakhs)) return '—';
  const sign = lakhs < 0 ? '-' : '';
  const absLakhs = Math.abs(lakhs);

  if (unit === 'crores') {
    const cr = absLakhs / 100;
    return `${sign}₹${cr.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Cr`;
  }
  if (unit === 'inr') {
    const inr = Math.round(absLakhs * 100000);
    return `${sign}₹${inr.toLocaleString('en-IN')}`;
  }
  return `${sign}₹${absLakhs.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L`;
}

export function convertLakhsToUnitValue(lakhs, unit = 'lakhs') {
  if (lakhs === null || lakhs === undefined) return null;
  if (unit === 'crores') return Number((lakhs / 100).toFixed(4));
  if (unit === 'inr') return Math.round(lakhs * 100000);
  return Number(lakhs.toFixed(2));
}

export function unitShortLabel(unit = 'lakhs') {
  if (unit === 'crores') return '₹ Cr';
  if (unit === 'inr') return '₹ INR';
  return '₹ Lakhs';
}

export function downloadFile(filename, content, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const SEVERITY_STYLES = {
  CRITICAL: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-600',
    border: 'border-l-rose-600',
    softBg: 'bg-rose-50/50',
  },
  HIGH: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    border: 'border-l-amber-500',
    softBg: 'bg-amber-50/50',
  },
  MEDIUM: {
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-500',
    border: 'border-l-sky-500',
    softBg: 'bg-sky-50/50',
  },
  LOW: {
    badge: 'bg-slate-100 text-slate-700 border-slate-300',
    dot: 'bg-slate-500',
    border: 'border-l-slate-400',
    softBg: 'bg-slate-50',
  },
  INFO: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    border: 'border-l-emerald-500',
    softBg: 'bg-emerald-50/50',
  },
};

export const STATUS_BADGES = {
  VALID: { label: 'Verified', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CORRECTED: { label: 'Cleaned / Fixed', className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  DUPLICATE_EXCLUDED: { label: 'Duplicate Excluded', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  SUPERSEDED_EXCLUDED: { label: 'Superseded (S1171)', className: 'bg-slate-100 text-slate-700 border-slate-300' },
  DISPUTED_DATE: { label: 'Disputed Date', className: 'bg-rose-50 text-rose-700 border-rose-200' },
};
