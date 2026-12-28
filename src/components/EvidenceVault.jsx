import React, { useState } from 'react';
import { FileCode2, Search, Download } from 'lucide-react';
import { STATUS_BADGES, formatMoneyFromLakhs, downloadFile } from '../utils/formatters';

export default function EvidenceVault({ rawJson, cleanedJson, unit }) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [showRawJsonModal, setShowRawJsonModal] = useState(false);

  const { cleanedFilings } = cleanedJson;

  const filtered = cleanedFilings.filter((item) => {
    const matchesStatus = statusFilter === 'ALL' ? true : item.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.id.toLowerCase().includes(q) ||
      item.form.toLowerCase().includes(q) ||
      String(item.derivedFinancialYear || '').toLowerCase().includes(q) ||
      item.correctionNotes.join(' ').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const exportCsv = () => {
    const headers = [
      'RawIndex',
      'ID',
      'Form',
      'RawFiled',
      'CleanFiled',
      'DerivedFY',
      'Status',
      'IncludeInTotals',
      'RawUnit',
      'CleanUnit',
      'RevenueLakhs',
      'ProfitLakhs',
      'Notes',
    ];
    const rows = cleanedFilings.map((r) => [
      r.rawIndex,
      r.id,
      r.form,
      r.rawFiled,
      r.cleanFiled,
      r.derivedFinancialYear || '',
      r.status,
      r.includeInActiveTotals,
      r.rawUnit || '',
      r.cleanUnit || '',
      r.cleanFinancials?.revenueLakhs ?? '',
      r.cleanFinancials?.profitLakhs ?? '',
      `"${(r.correctionNotes.join(' | ') || 'Clean').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    downloadFile('tarangini_cleaned_filings.csv', csv, 'text/csv');
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Complete Filing Ledger &amp; Untouched Raw Evidence Vault (19 Records)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Every single record from <span className="font-mono">raw_filings.json</span> is accounted for—showing whether it was verified, corrected, disputed, or excluded from totals.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setShowRawJsonModal((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              {showRawJsonModal ? 'Hide Side-by-Side JSON' : 'Inspect Raw vs Cleaned JSON'}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'ALL', label: 'All (19)' },
              { id: 'VALID', label: 'Verified' },
              { id: 'CORRECTED', label: 'Cleaned / Fixed' },
              { id: 'DISPUTED_DATE', label: 'Disputed Date' },
              { id: 'DUPLICATE_EXCLUDED', label: 'Duplicates' },
              { id: 'SUPERSEDED_EXCLUDED', label: 'Superseded' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  statusFilter === f.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by ID, form, FY..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Side-by-Side Raw vs Cleaned JSON Viewer */}
      {showRawJsonModal && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-rose-200 bg-slate-950 p-4 text-slate-100">
            <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-mono text-xs font-bold text-rose-300">
                data/raw_filings.json (Untouched Evidence)
              </span>
              <span className="text-[11px] text-slate-400">{rawJson.filings.length} raw objects</span>
            </div>
            <pre className="max-h-96 overflow-auto font-mono text-[11px] leading-relaxed text-slate-300">
              {JSON.stringify(rawJson, null, 2)}
            </pre>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-slate-950 p-4 text-slate-100">
            <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-mono text-xs font-bold text-emerald-300">
                data/cleaned_dataset.json (Cleaned Filings)
              </span>
              <span className="text-[11px] text-slate-400">{cleanedFilings.length} audited objects</span>
            </div>
            <pre className="max-h-96 overflow-auto font-mono text-[11px] leading-relaxed text-slate-300">
              {JSON.stringify(cleanedFilings, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Filings Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-3.5 py-3">#</th>
                <th className="px-3.5 py-3">ID</th>
                <th className="px-3.5 py-3">Form</th>
                <th className="px-3.5 py-3">Raw → Clean Date</th>
                <th className="px-3.5 py-3">Derived FY</th>
                <th className="px-3.5 py-3">Key Values (Normalized)</th>
                <th className="px-3.5 py-3">Audit Status</th>
                <th className="px-3.5 py-3">Audit &amp; Correction Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => {
                const badge = STATUS_BADGES[item.status] || STATUS_BADGES.VALID;
                return (
                  <tr
                    key={`${item.rawIndex}-${item.id}`}
                    className={!item.includeInActiveTotals ? 'bg-slate-50/80 opacity-85' : 'hover:bg-slate-50/60'}
                  >
                    <td className="px-3.5 py-3 font-mono text-slate-400">{item.rawIndex}</td>
                    <td className="px-3.5 py-3 font-mono font-bold text-slate-900">{item.id}</td>
                    <td className="px-3.5 py-3 font-semibold text-slate-800">{item.form}</td>
                    <td className="px-3.5 py-3 font-mono text-slate-700">
                      {item.rawFiled !== item.cleanFiled ? (
                        <span>
                          <span className="line-through text-rose-600">{item.rawFiled}</span> →{' '}
                          <span className="font-semibold text-emerald-700">{item.cleanFiled}</span>
                        </span>
                      ) : (
                        item.cleanFiled
                      )}
                    </td>
                    <td className="px-3.5 py-3 font-mono text-slate-600">
                      {item.rawFinancialYear ? (
                        item.rawFinancialYear
                      ) : (
                        <span className="text-indigo-700" title="Derived from filing date">
                          {item.derivedFinancialYear}
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-3 text-slate-700">
                      {item.cleanFinancials && (
                        <div className="font-mono">
                          Rev: <strong>{formatMoneyFromLakhs(item.cleanFinancials.revenueLakhs, unit)}</strong>
                          <br />
                          Prof:{' '}
                          <strong
                            className={
                              item.cleanFinancials.profitLakhs < 0 ? 'text-rose-600' : 'text-emerald-700'
                            }
                          >
                            {formatMoneyFromLakhs(item.cleanFinancials.profitLakhs, unit)}
                          </strong>
                        </div>
                      )}
                      {item.shareholders && <span className="font-mono">Shareholders: {item.shareholders}</span>}
                      {item.capitalInr && (
                        <span className="font-mono">
                          Capital: {formatMoneyFromLakhs(item.capitalInr / 100000, unit)}
                        </span>
                      )}
                      {item.raisedInr && (
                        <span className="font-mono">
                          {item.shares.toLocaleString('en-IN')} sh · {formatMoneyFromLakhs(item.raisedInr / 100000, unit)}
                        </span>
                      )}
                      {item.amountInr && (
                        <span className="font-mono">
                          {item.lender}: {formatMoneyFromLakhs(item.amountInr / 100000, unit)}
                        </span>
                      )}
                      {item.directorName && <span>Director: {item.directorName}</span>}
                    </td>
                    <td className="px-3.5 py-3">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.className}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 max-w-xs text-[11px] leading-relaxed text-slate-600">
                      {item.correctionNotes.length > 0 ? (
                        <ul className="list-disc pl-4 space-y-0.5">
                          {item.correctionNotes.map((n, idx) => (
                            <li key={idx}>{n}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-slate-400">No anomalies detected.</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
