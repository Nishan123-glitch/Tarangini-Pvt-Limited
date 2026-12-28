import React from 'react';
import {
  Scale,
  Calculator,
  BookOpen,
  Download,
  Printer,
  ShieldAlert,
  CheckCircle2,
  Building2,
  Layers,
} from 'lucide-react';
import { downloadFile } from '../utils/formatters';

export default function HeaderControls({
  audienceMode,
  setAudienceMode,
  unit,
  setUnit,
  datasetMode,
  setDatasetMode,
  activeTab,
  setActiveTab,
  tabs,
  rawJson,
  cleanedJson,
}) {
  const { analyticsSummary } = cleanedJson;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Identity + Controls Bar */}
        <div className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Building2 className="h-5 w-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  {analyticsSummary.companyOfficialName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                  <Scale className="h-3 w-3" />
                  CA &amp; Legal Portal
                </span>
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  Illustrative Data
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Brief alias: <span className="font-medium text-slate-700">{analyticsSummary.companyBriefAlias}</span>
                {' · '}
                <span>{analyticsSummary.fySpan}</span>
                {' · '}
                <span className="font-medium text-emerald-700">Raw Evidence Preserved</span>
              </p>
            </div>
          </div>

          {/* Interactive Global Controls */}
          <div className="no-print flex flex-wrap items-center gap-2">
            {/* Audience Mode Switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setAudienceMode('dual')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition ${
                  audienceMode === 'dual'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="h-3.5 w-3.5 text-indigo-600" />
                <span>Dual View</span>
              </button>
              <button
                type="button"
                onClick={() => setAudienceMode('ca-legal')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition ${
                  audienceMode === 'ca-legal'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calculator className="h-3.5 w-3.5 text-slate-700" />
                <span>CA &amp; Legal</span>
              </button>
              <button
                type="button"
                onClick={() => setAudienceMode('plain')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition ${
                  audienceMode === 'plain'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                <span>Plain English</span>
              </button>
            </div>

            {/* Currency Unit Switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-xs font-medium">
              {[
                { key: 'lakhs', label: '₹ Lakhs' },
                { key: 'crores', label: '₹ Crores' },
                { key: 'inr', label: '₹ INR' },
              ].map((u) => (
                <button
                  key={u.key}
                  type="button"
                  onClick={() => setUnit(u.key)}
                  className={`rounded-md px-2.5 py-1.5 transition ${
                    unit === u.key
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>

            {/* Dataset Comparison Toggle */}
            <button
              type="button"
              onClick={() => setDatasetMode(datasetMode === 'cleaned' ? 'raw' : 'cleaned')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                datasetMode === 'cleaned'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
              }`}
              title="Switch charts between Cleaned Data and Raw Uncleaned Distortions"
            >
              {datasetMode === 'cleaned' ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Cleaned Data</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Raw Errors Active</span>
                </>
              )}
            </button>

            {/* Quick Exports */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    'tarangini_cleaned_dataset.json',
                    JSON.stringify(cleanedJson, null, 2)
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                title="Download Cleaned JSON"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Cleaned JSON</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    'tarangini_raw_evidence.json',
                    JSON.stringify(rawJson, null, 2)
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                title="Download Untouched Raw JSON"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Raw Evidence</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                title="Print or Save as PDF"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Print Brief</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs (horizontally scrollable on mobile) */}
        <nav className="no-print -mb-px flex gap-1 overflow-x-auto pb-0.5 scrollbar-none" aria-label="Portal sections">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`group inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      tab.badgeTone === 'rose'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
