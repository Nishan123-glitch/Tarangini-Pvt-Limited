import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  Legend,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  AlertTriangle,
  ShieldAlert,
  FileWarning,
  ArrowUpRight,
  Landmark,
  CheckCircle2,
  XCircle,
  BookOpen,
  Scale,
} from 'lucide-react';
import {
  formatMoneyFromLakhs,
  convertLakhsToUnitValue,
  unitShortLabel,
} from '../utils/formatters';

export default function ExecutiveOverview({
  cleanedJson,
  unit,
  datasetMode,
  setDatasetMode,
  audienceMode,
  onNavigateTab,
}) {
  const { analyticsSummary, annualFinancials, auditFindings } = cleanedJson;
  const showPlain = audienceMode === 'dual' || audienceMode === 'plain';
  const showLegal = audienceMode === 'dual' || audienceMode === 'ca-legal';

  const chartData = annualFinancials.map((row) => {
    const revLakhs =
      datasetMode === 'cleaned' ? row.revenueLakhs : row.reportedRevenueLakhs;
    const profLakhs =
      datasetMode === 'cleaned' ? row.profitLakhs : row.reportedProfitLakhs;

    const rawYoy =
      datasetMode === 'cleaned'
        ? row.yoyRevenueGrowthPct
        : row.reportedYoyRevenueGrowthPct ?? row.yoyRevenueGrowthPct;

    return {
      fy: row.fy,
      hasAccounts: row.hasAccounts,
      revenue: convertLakhsToUnitValue(revLakhs, unit),
      profit: convertLakhsToUnitValue(profLakhs, unit),
      revenueLakhs: revLakhs,
      profitLakhs: profLakhs,
      netMarginPct:
        datasetMode === 'cleaned'
          ? row.netMarginPct
          : row.reportedRevenueLakhs
          ? Number(((row.reportedProfitLakhs / row.reportedRevenueLakhs) * 100).toFixed(2))
          : null,
      yoyGrowthPct: rawYoy,
      accountsStatus: row.accountsStatus,
    };
  });

  const criticalCount = auditFindings.filter((f) => f.severity === 'CRITICAL').length;
  const highCount = auditFindings.filter((f) => f.severity === 'HIGH').length;

  return (
    <div className="space-y-6">
      {/* Raw vs Cleaned Distortion Alert Banner */}
      {datasetMode === 'raw' ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h2 className="text-sm font-bold text-rose-900">
                Raw Uncleaned Distortion Mode Active — Look at FY 2023-24!
              </h2>
              <p className="mt-0.5 text-xs text-rose-800">
                Because raw filing <span className="font-mono font-semibold">S1239</span> mislabeled ₹8.91 Crores as &ldquo;lakhs&rdquo;,
                FY 2023-24 looks like a -98.6% collapse (₹8.91 L) instead of ₹891.00 L. Switch back to Cleaned Data to view corrected figures.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDatasetMode('cleaned')}
            className="shrink-0 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Restore Cleaned View
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border border-indigo-200 bg-linear-to-r from-indigo-50/90 via-white to-emerald-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Dual-Verified View: 61.1x Revenue Growth Alongside 10 Audited Data &amp; Compliance Findings
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Cleaned metrics exclude duplicate <span className="font-mono">S1081</span> &amp; superseded <span className="font-mono">S1166</span>, fix <span className="font-mono">S1239</span>&apos;s 100x unit error, and expose the missing FY 2020-21 gap &amp; disputed <span className="font-mono">S1190</span> loan date.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDatasetMode('raw')}
            className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Preview Raw Errors
          </button>
        </div>
      )}

      {/* Dual Executive KPI Grids: Equal Space for Financial Performance & Data Integrity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Financial Growth & Instability */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Financial Growth &amp; Instability</h2>
                <p className="text-xs text-slate-500">FY 2016-17 to FY 2024-25 (8 reported years)</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('financials')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <span>Full P&amp;L</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-xs font-medium text-slate-500">FY 2024-25 Revenue</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900">
                {formatMoneyFromLakhs(analyticsSummary.latestRevenueLakhs, unit)}
              </p>
              <p className="mt-1 text-xs font-semibold text-emerald-700">
                {analyticsSummary.revenueMultiple}x since FY16-17 ({analyticsSummary.revenueCagrPct}% CAGR)
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-xs font-medium text-slate-500">Cumulative Net Profit</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900">
                {formatMoneyFromLakhs(analyticsSummary.totalCumulativeProfitLakhs, unit)}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Blended margin <span className="font-semibold text-slate-800">{analyticsSummary.overallNetMarginPct}%</span> (FY24-25: {analyticsSummary.latestMarginPct}%)
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
              <p className="text-xs font-medium text-amber-800">Earnings Instability</p>
              <p className="mt-1 font-mono text-xl font-bold text-amber-950">
                {analyticsSummary.lossYearsCount} Loss Years
              </p>
              <p className="mt-1 text-xs text-amber-800">
                FY16-17 (-16.85%) &amp; FY19-20 (-11.40%) · {analyticsSummary.marginSpreadPct} pp spread
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-xs font-medium text-slate-500">Capital &amp; Debt Exposure</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900">
                {formatMoneyFromLakhs(analyticsSummary.debtFacilityLakhs, unit)} Debt
              </p>
              <p className="mt-1 text-xs text-slate-600">
                vs {formatMoneyFromLakhs(analyticsSummary.equityCapitalRaisedLakhs, unit)} equity raised · <span className="font-semibold text-rose-700">Repayment disputed</span>
              </p>
            </div>
          </div>
        </section>

        {/* Right: Data Audit & Legal Compliance (Equal Weight!) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <FileWarning className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Data Mistakes &amp; Statutory Compliance</h2>
                <p className="text-xs text-slate-500">Raw JSON audit trail &amp; MCA filing completeness</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('audit')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800"
            >
              <span>Inspect All 10</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
              <p className="text-xs font-medium text-rose-800">Audit Findings Logged</p>
              <p className="mt-1 font-mono text-xl font-bold text-rose-950">
                {auditFindings.length} Issues Found
              </p>
              <p className="mt-1 text-xs font-medium text-rose-800">
                {criticalCount} Critical · {highCount} High · Preserved transparently
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
              <p className="text-xs font-medium text-amber-800">Statutory Completeness</p>
              <p className="mt-1 font-mono text-xl font-bold text-amber-950">
                {analyticsSummary.statutoryCompliance.combinedCompletenessPct}%
              </p>
              <p className="mt-1 text-xs text-amber-900">
                Accounts {analyticsSummary.statutoryCompliance.accountsFiledCount}/9 · Annual Returns {analyticsSummary.statutoryCompliance.annualReturnFiledCount}/9
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-xs font-medium text-slate-500">Records Cleaned / Excluded</p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900">
                {analyticsSummary.correctedRecordCount} Fixed · {analyticsSummary.excludedRecordCount} Excluded
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Dup <span className="font-mono">S1081</span>, Revised <span className="font-mono">S1166</span>, Unit <span className="font-mono">S1239</span>
              </p>
            </div>

            <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-3.5">
              <p className="text-xs font-medium text-rose-800">Critical Legal Red Flags</p>
              <p className="mt-1 font-mono text-xl font-bold text-rose-950">
                FY20-21 + S1190
              </p>
              <p className="mt-1 text-xs text-rose-800">
                Full FY20-21 blackout &amp; loan repaid date before registration
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Audience Explanation Strip */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {showPlain && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <BookOpen className="h-4 w-4" />
              <span>Plain-English Summary (For Anyone)</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              <strong>Tarangini Packaging Pvt. Ltd.</strong> grew rapidly from ₹18.4 Lakhs in sales (2016-17) to ₹11.25 Crores (2024-25).
              However, its journey wasn&apos;t smooth: it lost money in 2016-17 and again in 2019-20, took a ₹1.20 Crore bank loan in Jan 2020,
              and its raw filing records contain major mistakes—such as entering 2023-24 Crores as &ldquo;Lakhs&rdquo;, missing an entire year (2020-21),
              and dating a loan repayment 7 months before the loan was even taken.
            </p>
          </div>
        )}
        {showLegal && (
          <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
              <Scale className="h-4 w-4" />
              <span>CA &amp; Legal Counsel Brief</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              High commercial trajectory (67.21% 8-yr CAGR) paired with material statutory &amp; evidentiary defects:
              (1) Sec. 92/137 default risk for missing FY 2020-21 AOC-4 &amp; 6 missing MGT-7 filings (33.3% return compliance);
              (2) Unreconciled Sec. 82 charge satisfaction on <span className="font-mono text-rose-300">S1190</span> (2019-06-30 vs <span className="font-mono">S1102</span> 2020-01-20);
              (3) Sec. 131 revision delta on FY 2021-22 (<span className="font-mono">S1166→S1171</span>); and
              (4) <span className="font-mono text-amber-300">S1239</span> unit misstatement requiring audited Balance Sheet &amp; GSTR-9 tie-out.
            </p>
          </div>
        )}
      </div>

      {/* Primary Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Chart 1: Revenue & Profit Trajectory */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Revenue &amp; Net Profit Trajectory ({unitShortLabel(unit)})
              </h3>
              <p className="text-xs text-slate-500">
                Shaded gap at FY 2020-21 marks missing statutory accounts ·{' '}
                {datasetMode === 'cleaned' ? 'Corrected & deduplicated' : 'Showing raw unit/scale error'}
              </p>
            </div>
          </div>
          <div className="h-72 w-full sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <ReferenceArea x1="2020-21" x2="2020-21" fill="#fef2f2" fillOpacity={0.9} />
                <XAxis dataKey="fy" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} width={58} />
                <Tooltip
                  formatter={(value, name) => [
                    value === null ? 'MISSING' : `${Number(value).toLocaleString('en-IN')} ${unitShortLabel(unit)}`,
                    name,
                  ]}
                  labelFormatter={(label) =>
                    label === '2020-21' ? 'FY 2020-21 — MISSING ACCOUNTS' : `FY ${label}`
                  }
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <ReferenceLine y={0} stroke="#94a3b8" />
                <Bar dataKey="revenue" name="Revenue" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.fy}
                      fill={
                        !entry.hasAccounts
                          ? '#fecdd3'
                          : datasetMode === 'raw' && entry.fy === '2023-24'
                          ? '#e11d48'
                          : '#4f46e5'
                      }
                    />
                  ))}
                </Bar>
                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Net Profit / Loss"
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#059669' }}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600" /> Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Net Profit / Loss (breaks across missing FY20-21)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-200 border border-rose-300" /> Missing FY 2020-21 Gap
            </span>
          </div>
        </section>

        {/* Chart 2: Instability & Margin Volatility */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              Profitability Instability &amp; Net Margin (%)
            </h3>
            <p className="text-xs text-slate-500">
              Highlights sharp loss contraction in FY 2016-17 (-16.85%) &amp; FY 2019-20 (-11.40%) vs steady 7.2%–9.1% recovery
            </p>
          </div>
          <div className="h-72 w-full sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="fy" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="%" width={48} />
                <Tooltip
                  formatter={(value, name) => [
                    value === null ? 'MISSING' : `${value}%`,
                    name,
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <ReferenceLine y={0} stroke="#64748b" strokeDasharray="4 4" />
                <Bar dataKey="netMarginPct" name="Net Profit Margin (%)" radius={[6, 6, 6, 6]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.fy}
                      fill={
                        entry.netMarginPct === null
                          ? '#e2e8f0'
                          : entry.netMarginPct < 0
                          ? '#e11d48'
                          : '#10b981'
                      }
                    />
                  ))}
                </Bar>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <span>
              Margin Range: <strong className="text-rose-700">{analyticsSummary.minMarginPct}%</strong> to{' '}
              <strong className="text-emerald-700">+{analyticsSummary.maxMarginPct}%</strong>
            </span>
            <span>
              Std Dev: <strong className="text-slate-900">{analyticsSummary.marginStdDevPct}%</strong>
            </span>
          </div>
        </section>
      </div>

      {/* Quick Spotlight: Key Governance & Statutory Snapshots */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Landmark className="h-4 w-4 text-indigo-600" />
            <span>Board &amp; Ownership</span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Current Directors: <strong className="text-slate-900">Meera Joshi</strong> &amp;{' '}
            <strong className="text-slate-900">Farah Khan</strong> (replaced Arvind Rao on 2020-12-02).
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Shareholders grew from <strong>2</strong> (FY17-18) to <strong>5</strong> (FY22-23), with 6 missing MGT-7 years.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Most Dangerous Raw Trap</span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            <strong className="font-mono text-slate-900">S1239</strong> (FY23-24) was tagged{' '}
            <span className="font-mono text-rose-700">&ldquo;lakhs&rdquo;</span> instead of{' '}
            <span className="font-mono text-emerald-700">&ldquo;crores&rdquo;</span>, hiding ₹8.82 Cr of turnover.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('audit')}
            className="mt-2 text-xs font-semibold text-indigo-600 hover:underline"
          >
            View AUD-01 Correction →
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <XCircle className="h-4 w-4 text-rose-600" />
            <span>Top Legal Blocker</span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            <strong className="font-mono text-slate-900">S1190</strong> claims the ₹1.20 Cr Sample Bank loan was repaid on{' '}
            <span className="font-mono text-rose-700">2019-06-30</span> — 204 days before <span className="font-mono">S1102</span> registered it.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('compliance')}
            className="mt-2 text-xs font-semibold text-rose-600 hover:underline"
          >
            Open Due-Diligence Checklist →
          </button>
        </div>
      </div>
    </div>
  );
}
