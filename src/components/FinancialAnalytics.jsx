import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Activity,
  Landmark,
  GitCompareArrows,
  AlertTriangle,
  Calculator,
} from 'lucide-react';
import { formatMoneyFromLakhs } from '../utils/formatters';

export default function FinancialAnalytics({ cleanedJson, unit, audienceMode }) {
  const { analyticsSummary, annualFinancials } = cleanedJson;
  const showPlain = audienceMode === 'dual' || audienceMode === 'plain';

  const yoyChartData = annualFinancials
    .filter((y) => y.yoyRevenueGrowthPct !== null)
    .map((y) => ({
      fy: y.fy,
      yoy: y.yoyRevenueGrowthPct,
      note: y.yoyNote,
    }));

  return (
    <div className="space-y-6">
      {/* KPI Strip for CAs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">8-Year Revenue CAGR</p>
          <p className="mt-1 font-mono text-2xl font-bold text-indigo-700">
            {analyticsSummary.revenueCagrPct}%
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {formatMoneyFromLakhs(analyticsSummary.firstRevenueLakhs, unit)} →{' '}
            {formatMoneyFromLakhs(analyticsSummary.latestRevenueLakhs, unit)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Cumulative Revenue (8 Yrs)</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {formatMoneyFromLakhs(analyticsSummary.totalCumulativeRevenueLakhs, unit)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Excludes duplicate S1081 &amp; superseded S1166
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Profitability Volatility (σ)</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-700">
            {analyticsSummary.marginStdDevPct}%
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Margin spread: {analyticsSummary.marginSpreadPct} pp ({analyticsSummary.minMarginPct}% to +{analyticsSummary.maxMarginPct}%)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">YoY Growth Volatility (σ)</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {analyticsSummary.growthStdDevPct}%
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Reflects hyper-growth + FY19-20 -7.6% contraction
          </p>
        </div>
      </div>

      {showPlain && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
          <strong className="text-emerald-900">What these numbers mean in simple terms:</strong>{' '}
          Every rupee of sales in FY 2016-17 grew into <strong>₹61.12</strong> by FY 2024-25. While the last 4 years (2021-22 to 2024-25) show steady 7%–9% profit margins, the earlier years were rocky—with losses in 2016-17 (-₹3.10 L) and 2019-20 (-₹22.60 L) plus a missing 2020-21 gap.
        </div>
      )}

      {/* Standardized 9-Year P&L Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-indigo-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Standardized 9-Year P&amp;L &amp; YoY Growth Schedule
              </h2>
              <p className="text-xs text-slate-500">
                All units normalized from raw Rupees / Lakhs / Crores · Explicit missing row retained for FY 2020-21
              </p>
            </div>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Financial Year</th>
                <th className="px-4 py-3">Filing ID</th>
                <th className="px-4 py-3">Filed Date</th>
                <th className="px-4 py-3">Raw Unit → Clean</th>
                <th className="px-4 py-3 text-right">Revenue</th>
                <th className="px-4 py-3 text-right">Net Profit / Loss</th>
                <th className="px-4 py-3 text-right">Net Margin</th>
                <th className="px-4 py-3 text-right">YoY Rev Growth</th>
                <th className="px-4 py-3">Audit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {annualFinancials.map((row) => {
                const isMissing = !row.hasAccounts;
                const isLoss = row.profitLakhs !== null && row.profitLakhs < 0;
                return (
                  <tr
                    key={row.fy}
                    className={
                      isMissing
                        ? 'bg-rose-50/70'
                        : row.accountsStatus === 'UNIT_CORRECTED'
                        ? 'bg-indigo-50/30'
                        : 'hover:bg-slate-50/80'
                    }
                  >
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">FY {row.fy}</td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {row.activeAccountId ?? <span className="text-rose-700 font-semibold">MISSING</span>}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">{row.accountsFiledDate ?? '—'}</td>
                    <td className="px-4 py-3">
                      {isMissing ? (
                        <span className="text-rose-700 font-medium">No Accounts Filed</span>
                      ) : row.rawUnit !== row.cleanUnit ? (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-rose-800">
                          {row.rawUnit} → {row.cleanUnit}
                        </span>
                      ) : (
                        <span className="font-mono text-slate-500">{row.rawUnit}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900">
                      {formatMoneyFromLakhs(row.revenueLakhs, unit)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-semibold ${
                        isMissing
                          ? 'text-slate-400'
                          : isLoss
                          ? 'text-rose-600'
                          : 'text-emerald-700'
                      }`}
                    >
                      {formatMoneyFromLakhs(row.profitLakhs, unit)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-semibold ${
                        isMissing
                          ? 'text-slate-400'
                          : isLoss
                          ? 'text-rose-600'
                          : 'text-slate-800'
                      }`}
                    >
                      {row.netMarginPct !== null ? `${row.netMarginPct}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {row.yoyRevenueGrowthPct === null ? (
                        <span className="text-slate-400">{row.fy === '2016-17' ? 'Base' : 'Gap'}</span>
                      ) : (
                        <span
                          className={`font-semibold ${
                            row.yoyRevenueGrowthPct < 0 ? 'text-rose-600' : 'text-indigo-700'
                          }`}
                        >
                          {row.yoyRevenueGrowthPct > 0 ? '+' : ''}
                          {row.yoyRevenueGrowthPct}%
                          {row.yoyBaseFy === '2019-20' && (
                            <span className="ml-1 text-[10px] font-normal text-amber-700">(2-yr)</span>
                          )}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {row.accountsStatus === 'MISSING' && (
                        <span className="inline-flex rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                          Missing AOC-4
                        </span>
                      )}
                      {row.accountsStatus === 'UNIT_CORRECTED' && (
                        <span className="inline-flex rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                          Unit Fixed (Cr)
                        </span>
                      )}
                      {row.accountsStatus === 'REVISED' && (
                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          Revised (vs S1166)
                        </span>
                      )}
                      {row.accountsStatus === 'EXTENDED_LATE' && (
                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          Late / COVID Ext
                        </span>
                      )}
                      {row.accountsStatus === 'FILED' && (
                        <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Verified
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-slate-200 md:hidden">
          {annualFinancials.map((row) => (
            <div key={row.fy} className={`p-4 ${!row.hasAccounts ? 'bg-rose-50/60' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-slate-900">FY {row.fy}</span>
                <span className="font-mono text-xs text-slate-500">
                  {row.activeAccountId ?? 'MISSING AOC-4'}
                </span>
              </div>
              {row.hasAccounts ? (
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500">Revenue: </span>
                    <strong className="font-mono text-slate-900">
                      {formatMoneyFromLakhs(row.revenueLakhs, unit)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Profit: </span>
                    <strong
                      className={`font-mono ${
                        row.profitLakhs < 0 ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {formatMoneyFromLakhs(row.profitLakhs, unit)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Margin: </span>
                    <strong className="font-mono">{row.netMarginPct}%</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">YoY: </span>
                    <strong className="font-mono">
                      {row.yoyRevenueGrowthPct !== null ? `${row.yoyRevenueGrowthPct}%` : 'Base'}
                    </strong>
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-xs font-medium text-rose-700">
                  Complete financial accounts blackout for FY 2020-21.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* YoY Growth Chart + Revision & Capital Structure Cards */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* YoY Growth Volatility Chart */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Year-on-Year Revenue Growth (%)</h3>
              <p className="text-xs text-slate-500">
                Shows early hyper-scaling (+423.9%), FY19-20 shock (-7.6%), and steady maturation (+26.2%)
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yoyChartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="fy" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="%" width={52} />
                <Tooltip
                  formatter={(v, _name, props) => [`${v}% (${props.payload.note})`, 'YoY Growth']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <ReferenceLine y={0} stroke="#64748b" />
                <Bar dataKey="yoy" radius={[6, 6, 0, 0]}>
                  {yoyChartData.map((d) => (
                    <Cell key={d.fy} fill={d.yoy < 0 ? '#e11d48' : '#4f46e5'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Revision Variance + Capital & Debt Card */}
        <div className="space-y-4">
          <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <GitCompareArrows className="h-4 w-4 text-amber-600" />
              <span>FY 2021-22 Revision Variance (S1166 → S1171)</span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Filed 49 days apart (<span className="font-mono">2022-10-27</span> vs <span className="font-mono">2022-12-15</span>).
              Higher sales paired with lower net profit warrants expense/tax reconciliation.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-white p-2.5 border border-slate-200">
                <p className="text-[11px] text-slate-500">Original (S1166)</p>
                <p className="mt-1 font-mono font-bold text-slate-800">{formatMoneyFromLakhs(402.9, unit)}</p>
                <p className="font-mono text-[11px] text-emerald-700">Profit {formatMoneyFromLakhs(31.5, unit)}</p>
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-indigo-200">
                <p className="text-[11px] text-indigo-700 font-semibold">Revised (S1171)</p>
                <p className="mt-1 font-mono font-bold text-slate-900">{formatMoneyFromLakhs(412.9, unit)}</p>
                <p className="font-mono text-[11px] text-emerald-700">Profit {formatMoneyFromLakhs(29.8, unit)}</p>
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-amber-200">
                <p className="text-[11px] text-amber-800 font-semibold">Net Delta</p>
                <p className="mt-1 font-mono font-bold text-emerald-700">+{formatMoneyFromLakhs(10.0, unit)}</p>
                <p className="font-mono text-[11px] text-rose-600">{formatMoneyFromLakhs(-1.7, unit)} profit</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Landmark className="h-4 w-4 text-indigo-600" />
              <span>Capital Structure &amp; Debt Exposure</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
                <p className="font-semibold text-slate-700">Equity Capital Raised</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {formatMoneyFromLakhs(46.0, unit)}
                </p>
                <p className="mt-1 text-slate-600">
                  {formatMoneyFromLakhs(1.0, unit)} incorporation + {formatMoneyFromLakhs(45.0, unit)} allotment (15,000 shares @ ₹300/share on 2019-02-15)
                </p>
              </div>
              <div className="rounded-xl bg-rose-50/50 p-3 border border-rose-200">
                <p className="font-semibold text-rose-800 flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Sample Bank Facility
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-rose-950">
                  {formatMoneyFromLakhs(120.0, unit)}
                </p>
                <p className="mt-1 text-rose-800">
                  Registered 2020-01-20 (<span className="font-mono">S1102</span>). Repayment (<span className="font-mono">S1190</span>) dated 2019-06-30 is chronologically invalid.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
