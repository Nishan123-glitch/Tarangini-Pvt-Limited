import React, { useState, useEffect } from 'react';
import {
  Scale,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Users,
  CalendarClock,
  ClipboardCheck,
} from 'lucide-react';

const INITIAL_CHECKLIST = [
  {
    id: 'chk-1',
    priority: 'CRITICAL',
    title: 'Obtain Bank NOC & Form CHG-4 Satisfaction Receipt for S1190 (₹1.20 Cr Sample Bank Loan)',
    detail: 'Confirm actual repayment date (raw date 2019-06-30 precedes registration 2020-01-20; ID sequence suggests mid-2023).',
    done: false,
  },
  {
    id: 'chk-2',
    priority: 'CRITICAL',
    title: 'Reconcile FY 2023-24 Accounts (S1239) with Signed Audited Financial Statements & GSTR-9',
    detail: 'Verify that ₹8.91 Cr turnover and ₹0.77 Cr profit match audited statements and rectify "lakhs" unit typo.',
    done: false,
  },
  {
    id: 'chk-3',
    priority: 'CRITICAL',
    title: 'Investigate Complete Missing FY 2020-21 AOC-4 & MGT-7 Filings',
    detail: 'Confirm whether filings exist on MCA V3 under a different SRN or calculate Sec. 92/137 daily compounding penalty.',
    done: false,
  },
  {
    id: 'chk-4',
    priority: 'HIGH',
    title: 'Requisition 6 Missing Annual Returns (MGT-7) & Register of Members (MGT-1)',
    detail: 'Trace how shareholder count changed from 2 (FY17-18) to 5 (FY22-23) following Feb 2019 ₹45 L share allotment (S1077).',
    done: false,
  },
  {
    id: 'chk-5',
    priority: 'HIGH',
    title: 'Review Board Resolution & Auditor Note for FY 2021-22 Revision (S1166 → S1171)',
    detail: 'Confirm Sec. 131 compliance and explain why revenue increased +₹10 L while net profit decreased -₹1.7 L.',
    done: false,
  },
  {
    id: 'chk-6',
    priority: 'MEDIUM',
    title: 'Verify Official CIN, Director DINs & Legal Name ("Tarangini Packaging Private Limited")',
    detail: 'Ensure all contracts avoid the shortened alias "Tarangini Private Limited" and verify Arvind Rao resignation (2020-12-02) DIR-11/DIR-12.',
    done: false,
  },
];

export default function ComplianceGovernance({ cleanedJson, audienceMode }) {
  const { annualFinancials, analyticsSummary } = cleanedJson;
  const showPlain = audienceMode === 'dual' || audienceMode === 'plain';

  const [checklist, setChecklist] = useState(() => {
    try {
      const saved = localStorage.getItem('tarangini_legal_checklist_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_CHECKLIST;
  });

  useEffect(() => {
    try {
      localStorage.setItem('tarangini_legal_checklist_v1', JSON.stringify(checklist));
    } catch {
      // ignore storage errors
    }
  }, [checklist]);

  const toggleItem = (id) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const completedCount = checklist.filter((c) => c.done).length;

  return (
    <div className="space-y-6">
      {/* Compliance Score Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Accounts (AOC-4) Completeness</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-indigo-700">
              {analyticsSummary.statutoryCompliance.accountsCompletenessPct}%
            </span>
            <span className="text-xs text-slate-500">
              ({analyticsSummary.statutoryCompliance.accountsFiledCount}/9 FYs)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600"
              style={{ width: `${analyticsSummary.statutoryCompliance.accountsCompletenessPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 shadow-xs">
          <p className="text-xs font-medium text-rose-800">Annual Return (MGT-7) Completeness</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-rose-700">
              {analyticsSummary.statutoryCompliance.annualReturnCompletenessPct}%
            </span>
            <span className="text-xs text-rose-700">
              ({analyticsSummary.statutoryCompliance.annualReturnFiledCount}/9 FYs)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-rose-100">
            <div
              className="h-full rounded-full bg-rose-600"
              style={{ width: `${analyticsSummary.statutoryCompliance.annualReturnCompletenessPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Current Board &amp; Shareholders</p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {analyticsSummary.boardComposition.currentDirectors.join(' & ')}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Last verified shareholders: <strong>5</strong> (FY 2022-23, <span className="font-mono">S1205</span>)
          </p>
        </div>
      </div>

      {showPlain && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
          <strong className="text-emerald-900">Legal Health in Plain English:</strong>{' '}
          Every Private Limited company in India must file two core annual reports: <strong>Accounts</strong> (financial performance) and an <strong>Annual Return</strong> (who owns shares &amp; runs the company). Tarangini filed 8 of 9 Accounts (missing 2020-21), but only 3 of 9 Annual Returns—creating a big ownership paper-trail gap for lawyers.
        </div>
      )}

      {/* 9-Year Statutory Compliance Matrix */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center gap-2">
          <Scale className="h-4 w-4 text-indigo-600" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              9-Year Statutory Filing Matrix (Companies Act, 2013)
            </h2>
            <p className="text-xs text-slate-500">
              Tracks AOC-4 Accounts, MGT-7 Annual Returns, Shareholding &amp; Material Corporate Events per Financial Year
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Financial Year</th>
                <th className="px-4 py-3">Accounts (AOC-4)</th>
                <th className="px-4 py-3">Annual Return (MGT-7)</th>
                <th className="px-4 py-3">Shareholders</th>
                <th className="px-4 py-3">Corporate / Legal Events in FY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {annualFinancials.map((row) => (
                <tr key={row.fy} className={!row.hasAccounts ? 'bg-rose-50/50' : 'hover:bg-slate-50/70'}>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">FY {row.fy}</td>
                  <td className="px-4 py-3">
                    {row.hasAccounts ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span className="font-mono">{row.activeAccountId}</span>
                        <span className="text-slate-500">({row.accountsFiledDate})</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-rose-700">
                        <XCircle className="h-3.5 w-3.5" />
                        MISSING
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {row.hasAnnualReturn ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span className="font-mono">{row.annualReturnId}</span>
                        <span className="text-slate-500">({row.annualReturnFiledDate})</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-rose-600">
                        <XCircle className="h-3.5 w-3.5" />
                        Missing
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-slate-800">
                    {row.shareholders ?? <span className="text-slate-400 font-sans font-normal">Unverified</span>}
                  </td>
                  <td className="px-4 py-3">
                    {row.events.length === 0 ? (
                      <span className="text-slate-400">No event filings</span>
                    ) : (
                      <ul className="space-y-1">
                        {row.events.map((ev) => (
                          <li key={ev.id} className="flex items-start gap-1.5">
                            <span
                              className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${
                                ev.status === 'DISPUTED_DATE' ? 'bg-rose-600' : 'bg-indigo-600'
                              }`}
                            />
                            <span className={ev.status === 'DISPUTED_DATE' ? 'text-rose-700 font-semibold' : 'text-slate-700'}>
                              <span className="font-mono font-semibold">{ev.id}</span>: {ev.summary}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom 2-Column: Governance Timeline + Interactive Due Diligence Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Governance & Capital Events Timeline */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Corporate &amp; Governance Event Timeline</h3>
          </div>
          <ol className="relative ml-2.5 border-l border-slate-200 space-y-4">
            {[
              {
                date: '2016-07-11',
                id: 'S1001',
                title: 'Company Incorporated (₹1.00 L Capital)',
                desc: 'Founding directors Meera Joshi & Arvind Rao appointed.',
                tone: 'indigo',
              },
              {
                date: '2019-02-15',
                id: 'S1077',
                title: 'Share Allotment (15,000 Shares · ₹45.00 L)',
                desc: 'Implied issue price ₹300/share. Face value vs premium & investor list unverified due to missing FY18-19 MGT-7.',
                tone: 'indigo',
              },
              {
                date: '2020-01-20',
                id: 'S1102',
                title: 'Secured Loan Registered (₹1.20 Cr — Sample Bank)',
                desc: 'Occurred during loss-making FY 2019-20 (-₹22.60 L net loss).',
                tone: 'amber',
              },
              {
                date: '2020-12-02',
                id: 'S1130 / S1131',
                title: 'Same-Day Director Transition (Arvind Rao → Farah Khan)',
                desc: 'Maintained statutory 2-director minimum under Sec. 149(1) during the unfiled FY 2020-21 gap.',
                tone: 'emerald',
              },
              {
                date: '2022-12-15',
                id: 'S1171',
                title: 'Revised FY 2021-22 Accounts Filed',
                desc: 'Superseded S1166; revenue +₹10 L, profit -₹1.7 L.',
                tone: 'amber',
              },
              {
                date: 'DISPUTED (Raw: 2019-06-30)',
                id: 'S1190',
                title: 'Loan Repayment Claimed (₹1.20 Cr — Sample Bank)',
                desc: 'Raw date precedes registration S1102 by 204 days; ID sequence suggests mid-2023. Pending Bank NOC.',
                tone: 'rose',
              },
              {
                date: '2023-11-28',
                id: 'S1205',
                title: 'Shareholders Recorded at 5 (FY 2022-23 Return)',
                desc: 'First MGT-7 since FY 2017-18 confirms expansion from 2 to 5 shareholders.',
                tone: 'indigo',
              },
            ].map((ev) => (
              <li key={ev.id} className="ml-5">
                <span
                  className={`absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white ${
                    ev.tone === 'rose'
                      ? 'bg-rose-600'
                      : ev.tone === 'amber'
                      ? 'bg-amber-500'
                      : ev.tone === 'emerald'
                      ? 'bg-emerald-600'
                      : 'bg-indigo-600'
                  }`}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-slate-500">{ev.date}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                    {ev.id}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-bold text-slate-900">{ev.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{ev.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Interactive Legal & CA Due-Diligence Checklist */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-indigo-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">Due-Diligence Sign-Off Checklist</h3>
                <p className="text-xs text-slate-500">Interactive tracker for CAs &amp; Legal Counsel (saved locally)</p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700">
              {completedCount}/{checklist.length} Done
            </span>
          </div>

          <div className="space-y-2.5">
            {checklist.map((item) => (
              <label
                key={item.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  item.done
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => toggleItem(item.id)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        item.priority === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-800'
                          : item.priority === 'HIGH'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {item.priority}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        item.done ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">{item.detail}</p>
                </div>
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
