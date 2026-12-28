import React, { useState } from 'react';
import {
  ShieldAlert,
  BookOpen,
  Scale,
  ArrowRight,
  Search,
  AlertOctagon,
  FileWarning,
  CheckCircle2,
} from 'lucide-react';
import { SEVERITY_STYLES } from '../utils/formatters';

export default function AuditMistakesLab({ cleanedJson, audienceMode }) {
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const { auditFindings } = cleanedJson;
  const showPlain = audienceMode === 'dual' || audienceMode === 'plain';
  const showLegal = audienceMode === 'dual' || audienceMode === 'ca-legal';

  const counts = {
    ALL: auditFindings.length,
    CRITICAL: auditFindings.filter((f) => f.severity === 'CRITICAL').length,
    HIGH: auditFindings.filter((f) => f.severity === 'HIGH').length,
    MEDIUM: auditFindings.filter((f) => f.severity === 'MEDIUM').length,
    LOW_INFO: auditFindings.filter((f) => f.severity === 'LOW' || f.severity === 'INFO').length,
  };

  const filtered = auditFindings.filter((f) => {
    const matchesSeverity =
      severityFilter === 'ALL'
        ? true
        : severityFilter === 'LOW_INFO'
        ? f.severity === 'LOW' || f.severity === 'INFO'
        : f.severity === severityFilter;

    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      f.code.toLowerCase().includes(q) ||
      f.title.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q) ||
      f.affectedIds.join(' ').toLowerCase().includes(q) ||
      f.plainEnglish.whatWasWrong.toLowerCase().includes(q);

    return matchesSeverity && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Intro Hero Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 border border-rose-200">
              <FileWarning className="h-3.5 w-3.5" />
              <span>Full Data Transparency — Nothing Hidden or Silently Deleted</span>
            </div>
            <h2 className="mt-2.5 text-lg font-bold text-slate-900 sm:text-xl">
              Data Mistakes, Missing Filings &amp; Forensic Corrections Ledger
            </h2>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              Every error, duplicate, chronological paradox, unit mislabeling, and statutory omission from the raw JSON is documented below—explaining{' '}
              <strong>what was wrong</strong>, <strong>how it was corrected</strong>, and <strong>what CAs &amp; Lawyers must verify</strong>.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:shrink-0">
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-center">
              <p className="font-mono text-lg font-bold text-rose-700">{counts.CRITICAL}</p>
              <p className="text-[11px] font-semibold text-rose-900">Critical</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-center">
              <p className="font-mono text-lg font-bold text-amber-700">{counts.HIGH}</p>
              <p className="text-[11px] font-semibold text-amber-900">High</p>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-center">
              <p className="font-mono text-lg font-bold text-sky-700">{counts.MEDIUM}</p>
              <p className="text-[11px] font-semibold text-sky-900">Medium</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-center">
              <p className="font-mono text-lg font-bold text-emerald-700">{counts.LOW_INFO}</p>
              <p className="text-[11px] font-semibold text-emerald-900">Low / Info</p>
            </div>
          </div>
        </div>

        {/* 4 Highlight Traps Visual Strip */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700">100x Unit Mislabeling</p>
            <p className="mt-1 text-xs font-semibold text-slate-900">S1239 (FY 2023-24)</p>
            <p className="mt-1 text-xs text-slate-600">
              <span className="line-through text-rose-700">₹8.91 Lakhs</span> →{' '}
              <strong className="text-emerald-700">₹8.91 Crores (₹891 L)</strong>
            </p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700">Time-Traveling Loan</p>
            <p className="mt-1 text-xs font-semibold text-slate-900">S1190 vs S1102</p>
            <p className="mt-1 text-xs text-slate-600">
              Repaid <span className="font-mono text-rose-700">2019-06-30</span> before registered{' '}
              <span className="font-mono text-slate-800">2020-01-20</span>
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800">Missing Whole Year</p>
            <p className="mt-1 text-xs font-semibold text-slate-900">FY 2020-21 Blackout</p>
            <p className="mt-1 text-xs text-slate-600">
              0 Accounts &amp; 0 Annual Returns (6/9 MGT-7s missing overall)
            </p>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-indigo-700">Double-Count Traps</p>
            <p className="mt-1 text-xs font-semibold text-slate-900">S1081 Dup &amp; S1166 Old</p>
            <p className="mt-1 text-xs text-slate-600">
              Prevented <strong className="text-slate-900">₹617.6 L</strong> phantom revenue inflation
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ALL', label: `All Findings (${counts.ALL})` },
            { id: 'CRITICAL', label: `Critical (${counts.CRITICAL})` },
            { id: 'HIGH', label: `High (${counts.HIGH})` },
            { id: 'MEDIUM', label: `Medium (${counts.MEDIUM})` },
            { id: 'LOW_INFO', label: `Low & Info (${counts.LOW_INFO})` },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setSeverityFilter(btn.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                severityFilter === btn.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ID, FY, or issue..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Audit Findings Cards */}
      <div className="space-y-4">
        {filtered.map((finding) => {
          const style = SEVERITY_STYLES[finding.severity] || SEVERITY_STYLES.LOW;
          return (
            <article
              key={finding.code}
              className={`rounded-2xl border border-slate-200 border-l-4 ${style.border} bg-white p-5 shadow-xs`}
            >
              {/* Card Header */}
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">{finding.code}</span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                      {finding.severity}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {finding.category}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      Affected: {finding.affectedIds.join(', ')} ({finding.affectedFY})
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{finding.title}</h3>
                </div>
              </div>

              {/* Dual-Audience Explanations */}
              <div className={`mt-4 grid grid-cols-1 gap-4 ${showPlain && showLegal ? 'lg:grid-cols-2' : ''}`}>
                {showPlain && (
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Plain-English Explanation</span>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-rose-700">What Was Wrong</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{finding.plainEnglish.whatWasWrong}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-emerald-700">How We Fixed It</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{finding.plainEnglish.howWeFixedIt}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-slate-600">Why It Matters</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{finding.plainEnglish.whyItMatters}</p>
                    </div>
                  </div>
                )}

                {showLegal && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-800">
                      <Scale className="h-3.5 w-3.5" />
                      <span>CA &amp; Legal Counsel Analysis</span>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-slate-600">Accounting Impact</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{finding.caLegalView.accountingImpact}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-rose-700">Legal &amp; Compliance Risk</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{finding.caLegalView.legalRisk}</p>
                    </div>
                    <div className="flex flex-col gap-1.5 pt-1 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200/80">
                      <span className="text-[11px] font-semibold text-indigo-700">
                        {finding.caLegalView.statuteRef}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white px-3 py-2 border border-slate-200 text-xs text-slate-800">
                      <span className="font-bold text-indigo-700">Recommended Action: </span>
                      {finding.caLegalView.recommendedAction}
                    </div>
                  </div>
                )}
              </div>

              {/* Before / After Evidence Diff */}
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-rose-200/70 bg-rose-50/30 p-3">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-rose-700">
                    <AlertOctagon className="h-3.5 w-3.5" />
                    <span>Raw JSON Evidence (Before)</span>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-800">
                    {finding.beforeSnippet}
                  </pre>
                </div>
                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/30 p-3">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Cleaned / Normalized Output (After)</span>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-800">
                    {finding.afterSnippet}
                  </pre>
                </div>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No audit findings match your current filter.
          </div>
        )}
      </div>
    </div>
  );
}
