import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const rawPath = path.join(rootDir, 'data', 'raw_filings.json');
const outPath = path.join(rootDir, 'data', 'cleaned_dataset.json');

const rawData = JSON.parse(fs.readFileSync(rawPath, 'utf8'));

function toIsoDate(dateStr) {
  if (!dateStr) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateStr);
  if (ddmmyyyy) {
    const [, dd, mm, yyyy] = ddmmyyyy;
    return `${yyyy}-${mm}-${dd}`;
  }
  return dateStr;
}

function deriveIndianFY(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const [y, m] = isoDate.split('-').map(Number);
  const startYear = m >= 4 ? y : y - 1;
  const endShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endShort}`;
}

function unitMultiplierToInr(unit) {
  switch (unit) {
    case 'rupees': return 1;
    case 'lakhs': return 100000;
    case 'crores': return 10000000;
    default: return 1;
  }
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function round4(n) {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}

const seenIds = new Set();
const cleanedFilings = rawData.filings.map((item, idx) => {
  const rawIndex = idx + 1;
  const cleanFiled = toIsoDate(item.filed);
  const derivedFy = item.financial_year ?? deriveIndianFY(cleanFiled);

  let status = 'VALID';
  let includeInActiveTotals = true;
  let cleanUnit = item.unit ?? null;
  let correctionNotes = [];
  let plainReason = null;

  if (item.filed !== cleanFiled) {
    status = 'CORRECTED';
    correctionNotes.push(`Normalized non-ISO date "${item.filed}" (DD/MM/YYYY) to ISO 8601 "${cleanFiled}".`);
  }

  if (seenIds.has(item.id)) {
    status = 'DUPLICATE_EXCLUDED';
    includeInActiveTotals = false;
    correctionNotes.push(`Duplicate filing ID "${item.id}" for FY ${item.financial_year}. Excluded from active totals to avoid double-counting.`);
    plainReason = 'Same financial report was entered twice with two different date formats.';
  }
  seenIds.add(item.id);

  if (item.id === 'S1166') {
    status = 'SUPERSEDED_EXCLUDED';
    includeInActiveTotals = false;
    correctionNotes.push(`Superseded by revised Accounts filing S1171 (filed 2022-12-15). Excluded from active FY 2021-22 metrics.`);
    plainReason = 'An updated/revised version of FY 2021-22 accounts was filed 49 days later (S1171).';
  }

  if (item.id === 'S1190') {
    status = 'DISPUTED_DATE';
    correctionNotes.push(`Chronological paradox: "Loan repaid" dated 2019-06-30 precedes "Loan registered" (S1102, 2020-01-20) by 204 days, while ID sequence S1171–S1204 indicates probable year typo (2023-06-30). Requires Bank NOC / CHG-4 verification.`);
    plainReason = 'The record says the ₹1.20 Cr loan was repaid 7 months before it was even taken. Needs bank verification.';
  }

  if (item.id === 'S1239') {
    status = 'CORRECTED';
    cleanUnit = 'crores';
    correctionNotes.push(`Unit mislabeling fixed: raw record tagged "lakhs" (revenue 8.91, profit 0.77), implying an impossible -98.6% drop between FY22-23 (₹6.38 Cr) and FY24-25 (₹11.246 Cr). Reclassified to "crores" (₹891.00 L revenue, ₹77.00 L profit).`);
    plainReason = 'Numbers were entered in Crores (8.91 Cr) but accidentally labeled as Lakhs, making a great year look like a 98.6% crash.';
  }

  if (item.id === 'S1014') {
    status = 'CORRECTED';
    correctionNotes.push(`Converted base unit from "rupees" (₹18,40,000 / -₹3,10,000) to standardized Lakhs/Crores/INR for cross-year comparability.`);
    plainReason = 'Early filing used exact Rupees instead of Lakhs; standardized so all years compare fairly.';
  }

  if (item.id === 'S1204') {
    correctionNotes.push(`Converted unit from "crores" (6.38 Cr / 0.54 Cr) to standardized Lakhs (₹638.00 L / ₹54.00 L) and INR.`);
  }

  // Compute reported vs cleaned financials for Accounts
  let reportedInr = null;
  let cleanFinancials = null;

  if (item.form === 'Accounts') {
    const rawMult = unitMultiplierToInr(item.unit);
    const cleanMult = unitMultiplierToInr(cleanUnit);

    reportedInr = {
      revenueInr: Math.round(item.revenue * rawMult),
      profitInr: Math.round(item.profit * rawMult),
      revenueLakhs: round2((item.revenue * rawMult) / 100000),
      profitLakhs: round2((item.profit * rawMult) / 100000),
    };

    const revInr = Math.round(item.revenue * cleanMult);
    const profInr = Math.round(item.profit * cleanMult);
    cleanFinancials = {
      revenueInr: revInr,
      profitInr: profInr,
      revenueLakhs: round2(revInr / 100000),
      profitLakhs: round2(profInr / 100000),
      revenueCrores: round4(revInr / 10000000),
      profitCrores: round4(profInr / 10000000),
      netMarginPct: round2((profInr / revInr) * 100),
    };
  }

  return {
    rawIndex,
    id: item.id,
    form: item.form,
    rawFiled: item.filed,
    cleanFiled,
    rawFinancialYear: item.financial_year,
    derivedFinancialYear: item.id === 'S1190' ? 'Disputed (Raw: 2019-20 | Probable: 2023-24)' : derivedFy,
    status,
    includeInActiveTotals,
    rawUnit: item.unit ?? null,
    cleanUnit,
    rawRevenue: item.revenue ?? null,
    rawProfit: item.profit ?? null,
    reportedFinancials: reportedInr,
    cleanFinancials,
    directors: item.directors ?? null,
    capitalInr: item.capital_inr ?? null,
    shareholders: item.shareholders ?? null,
    shares: item.shares ?? null,
    raisedInr: item.raised_inr ?? null,
    impliedSharePriceInr: item.shares && item.raised_inr ? round2(item.raised_inr / item.shares) : null,
    lender: item.lender ?? null,
    amountInr: item.amount_inr ?? null,
    directorName: item.name ?? null,
    note: item.note ?? null,
    correctionNotes,
    plainReason,
  };
});

// All 9 Financial Years from 2016-17 to 2024-25
const allFYs = [
  '2016-17', '2017-18', '2018-19', '2019-20',
  '2020-21', '2021-22', '2022-23', '2023-24', '2024-25'
];

const annualFinancials = allFYs.map((fy, index) => {
  const activeAccount = cleanedFilings.find(
    (f) => f.form === 'Accounts' && f.rawFinancialYear === fy && f.includeInActiveTotals
  );
  const supersededAccounts = cleanedFilings.filter(
    (f) => f.form === 'Accounts' && f.rawFinancialYear === fy && !f.includeInActiveTotals
  );
  const annualReturn = cleanedFilings.find(
    (f) => f.form === 'Annual return' && f.rawFinancialYear === fy
  );
  const fyEvents = cleanedFilings.filter(
    (f) => f.form !== 'Accounts' && f.form !== 'Annual return' &&
      (f.derivedFinancialYear === fy || (f.id === 'S1190' && fy === '2023-24'))
  );

  // Determine filing timeliness for Accounts
  let accountsStatus = 'MISSING';
  if (activeAccount) {
    if (activeAccount.id === 'S1171') accountsStatus = 'REVISED';
    else if (activeAccount.id === 'S1129') accountsStatus = 'EXTENDED_LATE';
    else if (activeAccount.id === 'S1239') accountsStatus = 'UNIT_CORRECTED';
    else accountsStatus = 'FILED';
  }

  return {
    fy,
    fyIndex: index + 1,
    hasAccounts: Boolean(activeAccount),
    accountsStatus,
    activeAccountId: activeAccount?.id ?? null,
    accountsFiledDate: activeAccount?.cleanFiled ?? null,
    rawUnit: activeAccount?.rawUnit ?? null,
    cleanUnit: activeAccount?.cleanUnit ?? null,
    revenueLakhs: activeAccount?.cleanFinancials?.revenueLakhs ?? null,
    profitLakhs: activeAccount?.cleanFinancials?.profitLakhs ?? null,
    revenueCrores: activeAccount?.cleanFinancials?.revenueCrores ?? null,
    profitCrores: activeAccount?.cleanFinancials?.profitCrores ?? null,
    revenueInr: activeAccount?.cleanFinancials?.revenueInr ?? null,
    profitInr: activeAccount?.cleanFinancials?.profitInr ?? null,
    reportedRevenueLakhs: activeAccount?.reportedFinancials?.revenueLakhs ?? null,
    reportedProfitLakhs: activeAccount?.reportedFinancials?.profitLakhs ?? null,
    netMarginPct: activeAccount?.cleanFinancials?.netMarginPct ?? null,
    supersededIds: supersededAccounts.map((s) => s.id),
    hasAnnualReturn: Boolean(annualReturn),
    annualReturnId: annualReturn?.id ?? null,
    annualReturnFiledDate: annualReturn?.cleanFiled ?? null,
    shareholders: annualReturn?.shareholders ?? null,
    events: fyEvents.map((e) => ({
      id: e.id,
      form: e.form,
      filed: e.cleanFiled,
      status: e.status,
      summary:
        e.form === 'Incorporation' ? `Incorporated with ₹${(e.capitalInr / 100000).toFixed(2)} L capital (${e.directors.join(', ')})` :
        e.form === 'Share allotment' ? `Allotted ${e.shares.toLocaleString('en-IN')} shares raising ₹${(e.raisedInr / 100000).toFixed(2)} L (@ ₹${e.impliedSharePriceInr}/share)` :
        e.form === 'Loan registered' ? `Registered ₹${(e.amountInr / 100000).toFixed(2)} L loan from ${e.lender}` :
        e.form === 'Director left' ? `Director resigned: ${e.directorName}` :
        e.form === 'Director joined' ? `Director appointed: ${e.directorName}` :
        e.form === 'Loan repaid' ? `Loan repayment claimed for ₹${(e.amountInr / 100000).toFixed(2)} L (Raw date 2019-06-30 DISPUTED)` :
        e.form
    })),
  };
});

// Compute YoY Growth (vs prior available reported year, explicitly noting FY 2020-21 gap for 2021-22)
for (let i = 0; i < annualFinancials.length; i++) {
  const curr = annualFinancials[i];
  if (!curr.hasAccounts) {
    curr.yoyRevenueGrowthPct = null;
    curr.yoyBaseFy = null;
    curr.yoyNote = 'Accounts missing for FY 2020-21';
    continue;
  }
  if (i === 0) {
    curr.yoyRevenueGrowthPct = null;
    curr.yoyBaseFy = null;
    curr.yoyNote = 'Base year of operations';
    continue;
  }
  let prevIdx = i - 1;
  while (prevIdx >= 0 && !annualFinancials[prevIdx].hasAccounts) {
    prevIdx--;
  }
  if (prevIdx >= 0) {
    const prev = annualFinancials[prevIdx];
    const growth = ((curr.revenueLakhs - prev.revenueLakhs) / prev.revenueLakhs) * 100;
    curr.yoyRevenueGrowthPct = round2(growth);
    curr.yoyBaseFy = prev.fy;
    curr.yoyNote = prevIdx === i - 1 ? `vs ${prev.fy}` : `2-year jump vs ${prev.fy} (FY 2020-21 missing)`;

    // Reported (uncleaned) YoY distortion
    if (curr.reportedRevenueLakhs !== null && prev.reportedRevenueLakhs !== null) {
      curr.reportedYoyRevenueGrowthPct = round2(
        ((curr.reportedRevenueLakhs - prev.reportedRevenueLakhs) / prev.reportedRevenueLakhs) * 100
      );
    }
  }
}

// Compute Analytics Summary
const reportedYears = annualFinancials.filter((y) => y.hasAccounts);
const firstYear = reportedYears[0]; // 2016-17: 18.4 L
const lastYear = reportedYears[reportedYears.length - 1]; // 2024-25: 1124.6 L
const yearsSpan = 8; // 2016-17 to 2024-25 = 8 compounding periods
const revenueCagrPct = round2((Math.pow(lastYear.revenueLakhs / firstYear.revenueLakhs, 1 / yearsSpan) - 1) * 100);

const totalRevenueLakhs = round2(reportedYears.reduce((acc, y) => acc + y.revenueLakhs, 0));
const totalProfitLakhs = round2(reportedYears.reduce((acc, y) => acc + y.profitLakhs, 0));
const overallNetMarginPct = round2((totalProfitLakhs / totalRevenueLakhs) * 100);

const margins = reportedYears.map((y) => y.netMarginPct);
const meanMargin = margins.reduce((a, b) => a + b, 0) / margins.length;
const marginStdDev = round2(Math.sqrt(margins.reduce((a, m) => a + Math.pow(m - meanMargin, 2), 0) / margins.length));

const singleYearGrowths = annualFinancials
  .filter((y) => y.yoyRevenueGrowthPct !== null && y.yoyBaseFy === allFYs[y.fyIndex - 2])
  .map((y) => y.yoyRevenueGrowthPct);
const meanGrowth = singleYearGrowths.reduce((a, b) => a + b, 0) / singleYearGrowths.length;
const growthStdDev = round2(Math.sqrt(singleYearGrowths.reduce((a, g) => a + Math.pow(g - meanGrowth, 2), 0) / singleYearGrowths.length));

const accountsFiledCount = annualFinancials.filter((y) => y.hasAccounts).length;
const annualReturnFiledCount = annualFinancials.filter((y) => y.hasAnnualReturn).length;
const totalStatutoryExpected = allFYs.length * 2; // 9 Accounts + 9 Annual Returns = 18
const totalStatutoryFiled = accountsFiledCount + annualReturnFiledCount;

const analyticsSummary = {
  companyOfficialName: rawData.company,
  companyBriefAlias: 'Tarangini Private Limited',
  syntheticDataNote: rawData.note,
  rawRecordCount: rawData.filings.length,
  activeCleanedRecordCount: cleanedFilings.filter((f) => f.includeInActiveTotals).length,
  excludedRecordCount: cleanedFilings.filter((f) => !f.includeInActiveTotals).length,
  disputedRecordCount: cleanedFilings.filter((f) => f.status === 'DISPUTED_DATE').length,
  correctedRecordCount: cleanedFilings.filter((f) => f.status === 'CORRECTED').length,
  fySpan: 'FY 2016-17 to FY 2024-25 (9 Financial Years)',
  firstRevenueLakhs: firstYear.revenueLakhs,
  latestRevenueLakhs: lastYear.revenueLakhs,
  latestRevenueCrores: lastYear.revenueCrores,
  latestProfitLakhs: lastYear.profitLakhs,
  latestProfitCrores: lastYear.profitCrores,
  latestMarginPct: lastYear.netMarginPct,
  revenueMultiple: round2(lastYear.revenueLakhs / firstYear.revenueLakhs),
  revenueCagrPct,
  totalCumulativeRevenueLakhs: totalRevenueLakhs,
  totalCumulativeProfitLakhs: totalProfitLakhs,
  overallNetMarginPct,
  profitableYearsCount: reportedYears.filter((y) => y.profitLakhs > 0).length,
  lossYearsCount: reportedYears.filter((y) => y.profitLakhs < 0).length,
  lossYears: reportedYears.filter((y) => y.profitLakhs < 0).map((y) => ({ fy: y.fy, profitLakhs: y.profitLakhs, netMarginPct: y.netMarginPct })),
  missingAccountsYears: annualFinancials.filter((y) => !y.hasAccounts).map((y) => y.fy),
  missingAnnualReturnYears: annualFinancials.filter((y) => !y.hasAnnualReturn).map((y) => y.fy),
  marginSpreadPct: round2(Math.max(...margins) - Math.min(...margins)),
  minMarginPct: Math.min(...margins),
  maxMarginPct: Math.max(...margins),
  marginStdDevPct: marginStdDev,
  growthStdDevPct: growthStdDev,
  equityCapitalRaisedLakhs: 46.0, // 1.0 L initial + 45.0 L allotment
  debtFacilityLakhs: 120.0, // Sample Bank loan
  statutoryCompliance: {
    accountsFiledCount,
    accountsTotalExpected: allFYs.length,
    accountsCompletenessPct: round2((accountsFiledCount / allFYs.length) * 100),
    annualReturnFiledCount,
    annualReturnTotalExpected: allFYs.length,
    annualReturnCompletenessPct: round2((annualReturnFiledCount / allFYs.length) * 100),
    combinedCompletenessPct: round2((totalStatutoryFiled / totalStatutoryExpected) * 100),
  },
  boardComposition: {
    foundingDirectors: ['Meera Joshi', 'Arvind Rao'],
    currentDirectors: ['Meera Joshi', 'Farah Khan'],
    transitionDate: '2020-12-02',
    shareholderHistory: [
      { fy: '2016-17', shareholders: 2, filingId: 'S1015' },
      { fy: '2017-18', shareholders: 2, filingId: 'S1043' },
      { fy: '2022-23', shareholders: 5, filingId: 'S1205' },
    ],
  },
};

const auditFindings = [
  {
    code: 'AUD-01',
    severity: 'CRITICAL',
    category: 'Unit Mislabeling',
    affectedIds: ['S1239'],
    affectedFY: '2023-24',
    title: 'FY 2023-24 Accounts Labeled in "Lakhs" Instead of "Crores" (100x Scale Error)',
    plainEnglish: {
      whatWasWrong: 'The financial filing for FY 2023-24 wrote revenue as 8.91 and profit as 0.77, but tagged the unit as "lakhs" instead of "crores". That made it look like sales crashed by 98.6% from ₹6.38 Crore to ₹8.91 Lakh, before suddenly jumping 12,522% the next year.',
      howWeFixedIt: 'We reclassified S1239’s unit from "lakhs" to "crores" so ₹8.91 Cr = ₹891.00 Lakhs revenue and ₹0.77 Cr = ₹77.00 Lakhs profit. This restores smooth, logical growth (+39.66% YoY) with an 8.64% net margin matching adjacent years.',
      whyItMatters: 'Without fixing this, investors, banks, or courts looking at raw figures would falsely assume the company nearly collapsed in 2023-24.'
    },
    caLegalView: {
      accountingImpact: 'Understates FY 2023-24 turnover and PAT by a factor of 100x (₹882.09 L revenue understatement). Distorts multi-year CAGR, creditworthiness ratios, and GST/Income-Tax reconciliation.',
      legalRisk: 'Material misstatement in statutory AOC-4/financial extract; requires Board rectification / Form AOC-4 revision or explanatory note before reliance in M&A or loan covenants.',
      statuteRef: 'Companies Act, 2013 — Sec. 129 & Sec. 137 (True & Fair Financial Statements)',
      recommendedAction: 'Cross-verify S1239 against signed Audited Balance Sheet, Form 26AS / AIS, and GSTR-9 annual return for FY 2023-24.'
    },
    beforeSnippet: '{"id": "S1239", "financial_year": "2023-24", "unit": "lakhs", "revenue": 8.91, "profit": 0.77}',
    afterSnippet: '{"id": "S1239", "financial_year": "2023-24", "unit": "crores (corrected)", "revenue_lakhs": 891.00, "profit_lakhs": 77.00, "net_margin_pct": 8.64}'
  },
  {
    code: 'AUD-02',
    severity: 'CRITICAL',
    category: 'Chronological Paradox',
    affectedIds: ['S1190', 'S1102'],
    affectedFY: '2019-20 / 2023-24 (Disputed)',
    title: 'Loan Repayment Dated 7 Months Before Loan Was Registered',
    plainEnglish: {
      whatWasWrong: 'The company registered a ₹1.20 Crore loan from Sample Bank on 20 January 2020 (S1102), but the loan repayment record (S1190) says it was filed on 30 June 2019 — nearly 7 months BEFORE the loan existed.',
      howWeFixedIt: 'Because filing IDs increment chronologically (S1171 is Dec 2022 and S1204 is Oct 2023), S1190 likely belongs to mid-2023 (e.g. 2023-06-30). We did NOT guess a fake verified date — instead we flagged S1190 as "Disputed Date" requiring bank proof.',
      whyItMatters: 'A lender or buyer doing due diligence cannot tell if the ₹1.20 Cr loan is legally settled or still an active debt on company assets.'
    },
    caLegalView: {
      accountingImpact: 'Creates ambiguity over whether ₹1.20 Cr secured borrowing remained outstanding on FY 2019-20 through FY 2022-23 balance sheets and whether interest expense should appear in P&L.',
      legalRisk: 'Unresolved Charge Satisfaction (CHG-4) creates cloud on title over company assets; invalid filing date prevents automated lien-release verification.',
      statuteRef: 'Companies Act, 2013 — Sec. 77 (Registration of Charges) & Sec. 82 (Satisfaction of Charge / Form CHG-4)',
      recommendedAction: 'Obtain original Bank No-Objection Certificate (NOC), loan closure statement, and MCA Form CHG-4 acknowledgment SRN.'
    },
    beforeSnippet: 'S1102 Loan registered: 2020-01-20 (₹1.20 Cr)\nS1190 Loan repaid:     2019-06-30 (₹1.20 Cr)',
    afterSnippet: 'S1190 marked DISPUTED_DATE (204 days before S1102). Probable sequence window: Dec 2022 – Oct 2023 (likely 2023-06-30). Pending Bank NOC.'
  },
  {
    code: 'AUD-03',
    severity: 'CRITICAL',
    category: 'Missing Fiscal Year',
    affectedIds: ['FY 2020-21'],
    affectedFY: '2020-21',
    title: 'Complete Statutory Filing Blackout for FY 2020-21 (Missing Accounts & Annual Return)',
    plainEnglish: {
      whatWasWrong: 'Between FY 2019-20 and FY 2021-22, an entire financial year (FY 2020-21) is completely missing from the financial accounts and annual returns — even though a director resigned and a new director joined in December 2020.',
      howWeFixedIt: 'We inserted FY 2020-21 explicitly as a "Missing Data Gap" in every chart and table instead of hiding it, and calculated FY 2021-22 growth transparently as a 2-year jump from FY 2019-20.',
      whyItMatters: 'FY 2020-21 was the COVID-19 pandemic year right after the company posted a ₹22.6 L loss and took a ₹1.20 Cr loan. Missing that year hides how the company survived or restructured.'
    },
    caLegalView: {
      accountingImpact: 'Breaks continuous retained-earnings reconciliation between FY 2019-20 (-₹22.6 L loss) and FY 2021-22 (+₹29.8 L profit). Prevents 1-year YoY audit for FY 2020-21 and FY 2021-22.',
      legalRisk: 'Non-filing of AOC-4 and MGT-7 attracts daily statutory late penalties (₹100/day per form with no upper cap), officer-in-default liability, and potential director disqualification risk if continued.',
      statuteRef: 'Companies Act, 2013 — Sec. 92 (Annual Return), Sec. 137 (Financial Statements), Sec. 164(2)',
      recommendedAction: 'Check MCA Master Data / SRN receipts for FY 2020-21 AOC-4 and MGT-7; compute potential compounding/adjudication penalties if unfiled.'
    },
    beforeSnippet: 'S1129 (FY 2019-20) -> [No FY 2020-21 Accounts/Return] -> S1166/S1171 (FY 2021-22)',
    afterSnippet: 'Explicit gap row inserted for FY 2020-21 (0 Accounts, 0 Annual Returns; 2 Director Events S1130/S1131 logged).'
  },
  {
    code: 'AUD-04',
    severity: 'HIGH',
    category: 'Missing Statutory Filings',
    affectedIds: ['FY 2018-19', 'FY 2019-20', 'FY 2020-21', 'FY 2021-22', 'FY 2023-24', 'FY 2024-25'],
    affectedFY: '6 of 9 Financial Years',
    title: '67% of Annual Returns (6 out of 9 Years) Missing — Cap-Table Blind Spot',
    plainEnglish: {
      whatWasWrong: 'Annual Returns (which show who owns shares in the company) exist for only 3 years (2016-17, 2017-18, and 2022-23). Six years are missing, so we see shareholders jump from 2 to 5 without knowing when or how the new owners joined.',
      howWeFixedIt: 'We built a 9-year Compliance Matrix highlighting every missing Annual Return and linked the Feb 2019 Share Allotment (S1077, ₹45 L) as the probable trigger for ownership expansion.',
      whyItMatters: 'Lawyers verifying who legally owns the company cannot sign off on share transfers, dividends, or acquisitions without the missing ownership records.'
    },
    caLegalView: {
      accountingImpact: 'Shareholding dilution and securities premium utilization following S1077 (15,000 shares @ ₹300/share) cannot be reconciled across FY 2018-19 to FY 2021-22.',
      legalRisk: 'Only 33.3% MGT-7 compliance in dataset. Creates title/cap-table verification gaps for shareholder agreements, FEMA/valuation compliance, and right-of-first-refusal checks.',
      statuteRef: 'Companies Act, 2013 — Sec. 92(4) (Annual Return within 60 days of AGM) & Sec. 88 (Register of Members)',
      recommendedAction: 'Requisition Register of Members (MGT-1), Share Transfer Deeds (SH-4), and missing MGT-7/MGT-7A filings for all 6 gap years.'
    },
    beforeSnippet: 'Annual returns present: S1015 (2016-17), S1043 (2017-18), S1205 (2022-23)',
    afterSnippet: 'Compliance completeness tracked at 3/9 Annual Returns (33.3%); 6 missing years flagged in Compliance Matrix.'
  },
  {
    code: 'AUD-05',
    severity: 'HIGH',
    category: 'Duplicate & Date Format',
    affectedIds: ['S1081'],
    affectedFY: '2018-19',
    title: 'Duplicate S1081 Record with Inconsistent DD/MM/YYYY vs ISO Date Format',
    plainEnglish: {
      whatWasWrong: 'The exact same FY 2018-19 Accounts filing (S1081) appeared twice in a row — once dated "29/10/2019" and once dated "2019-10-29".',
      howWeFixedIt: 'We converted "29/10/2019" to standard "2019-10-29" and excluded the duplicate copy from calculations while keeping it visible in the audit log.',
      whyItMatters: 'If someone summed the raw JSON directly, FY 2018-19 revenue (₹214.7 L) and profit (₹18.2 L) would be counted twice!'
    },
    caLegalView: {
      accountingImpact: 'Prevents ₹214.70 L revenue and ₹18.20 L profit overstatement in cumulative 9-year totals and average margin calculations.',
      legalRisk: 'Duplicate SRN/filing ID ingestion indicates ETL/data-entry hygiene failure; date format inconsistency causes parser failures across jurisdictions.',
      statuteRef: 'ISO 8601 Date Standard & Audit Working Paper Reconciliation',
      recommendedAction: 'Enforce unique filing ID constraints and ISO YYYY-MM-DD validation on all MCA JSON ingestion pipelines.'
    },
    beforeSnippet: 'Row 7: {"id": "S1081", "filed": "29/10/2019", "revenue": 214.7}\nRow 8: {"id": "S1081", "filed": "2019-10-29", "revenue": 214.7}',
    afterSnippet: 'Single active S1081 ("2019-10-29"); Row 8 tagged DUPLICATE_EXCLUDED in audit ledger.'
  },
  {
    code: 'AUD-06',
    severity: 'HIGH',
    category: 'Superseded Revision',
    affectedIds: ['S1166', 'S1171'],
    affectedFY: '2021-22',
    title: 'Original (S1166) and Revised (S1171) FY 2021-22 Accounts Both Present',
    plainEnglish: {
      whatWasWrong: 'FY 2021-22 has two different Accounts filings: an October 2022 version (Revenue ₹402.9 L, Profit ₹31.5 L) and a December 2022 "Revised" version (Revenue ₹412.9 L, Profit ₹29.8 L).',
      howWeFixedIt: 'We kept the Revised filing (S1171) as the official number and marked S1166 as "Superseded" so they never get added together.',
      whyItMatters: 'Interestingly, revised revenue went UP by ₹10 L while profit went DOWN by ₹1.7 L — CAs need to check why expenses or taxes rose in the revision.'
    },
    caLegalView: {
      accountingImpact: 'Excluding S1166 prevents ₹402.90 L revenue double-counting. Variance (+₹10.00 L revenue / -₹1.70 L net profit; margin compression from 7.82% to 7.22%) signals post-filing audit or tax adjustment.',
      legalRisk: 'Revision of financial statements after adoption/filing is strictly regulated under Sec. 131 (requires Tribunal approval for voluntary revision) unless correcting clerical/defective AOC-4 filing.',
      statuteRef: 'Companies Act, 2013 — Sec. 131 (Voluntary Revision of Financial Statements) & Sec. 137',
      recommendedAction: 'Inspect Board resolution and Auditor addendum explaining the ₹10 L revenue / -₹1.7 L profit revision between 2022-10-27 and 2022-12-15.'
    },
    beforeSnippet: 'S1166 (2022-10-27): Rev 402.9 L, Profit 31.5 L\nS1171 (2022-12-15): Rev 412.9 L, Profit 29.8 L [Revised]',
    afterSnippet: 'Active FY 2021-22 = S1171 (₹412.90 L / ₹29.80 L). S1166 marked SUPERSEDED_EXCLUDED (Δ Rev +₹10 L, Δ Profit -₹1.7 L).'
  },
  {
    code: 'AUD-07',
    severity: 'MEDIUM',
    category: 'Mixed Currency Units',
    affectedIds: ['S1014', 'S1042', 'S1081', 'S1129', 'S1166', 'S1171', 'S1204', 'S1239', 'S1266'],
    affectedFY: 'All Reported Years',
    title: 'Three Incompatible Units ("rupees", "lakhs", "crores") Mixed Across Filings',
    plainEnglish: {
      whatWasWrong: 'The company switched units randomly across years: Rupees in 2016-17 (1,840,000), Lakhs in 2017-18 (96.4), Crores in 2022-23 (6.38), and back to Lakhs in 2024-25 (1124.6).',
      howWeFixedIt: 'We standardized every single rupee, lakh, and crore figure into one unified scale, and added a 1-click unit switcher (Lakhs / Crores / INR) on the webpage.',
      whyItMatters: 'Mixing units makes raw charts completely unreadable and causes huge human calculation errors.'
    },
    caLegalView: {
      accountingImpact: 'Schedule III of the Companies Act, 2013 mandates consistent rounding-off units across comparative periods once turnover crosses statutory thresholds.',
      legalRisk: 'Inconsistent unit conventions across board/MCA filings invite clerical errors (directly causing AUD-01 in S1239).',
      statuteRef: 'Companies Act, 2013 — Schedule III (General Instructions for Financial Statements)',
      recommendedAction: 'Adopt a single canonical reporting unit (Lakhs or Crores) across all internal MIS and statutory filings.'
    },
    beforeSnippet: '2016-17: 1840000 "rupees" | 2017-18: 96.4 "lakhs" | 2022-23: 6.38 "crores"',
    afterSnippet: 'Canonical normalization: 2016-17 = ₹18.40 L | 2017-18 = ₹96.40 L | 2022-23 = ₹638.00 L'
  },
  {
    code: 'AUD-08',
    severity: 'MEDIUM',
    category: 'Entity & Schema Gaps',
    affectedIds: ['Company Header', 'S1001', 'S1077', 'S1102', 'S1130', 'S1131', 'S1190'],
    affectedFY: 'All Years',
    title: 'Entity Name Mismatch, Null Event Financial Years & Missing Statutory IDs',
    plainEnglish: {
      whatWasWrong: 'The project brief calls the company "Tarangini Private Limited", while the official records say "Tarangini Packaging Private Limited". Also, 6 event filings leave "financial_year" blank (null), and key IDs like CIN or Director DINs are missing.',
      howWeFixedIt: 'We preserved the official registered name ("Tarangini Packaging Private Limited") as primary, noted the casual alias, and auto-mapped every event date to its April–March Indian Financial Year.',
      whyItMatters: 'Signing legal contracts under a slightly wrong company name can create enforceability disputes, and missing IDs prevent official registry lookups.'
    },
    caLegalView: {
      accountingImpact: 'Lack of Balance Sheet, Cash Flow, Tax/Depreciation, and Face Value vs. Securities Premium split (S1077 ₹300/share) limits deeper ratio analysis (ROE, Debt/Equity, Current Ratio).',
      legalRisk: 'Legal agreements must match exact CIN-registered name ("Tarangini Packaging Private Limited"). Missing DINs and Charge IDs prevent MCA V3 cross-verification.',
      statuteRef: 'Companies Act, 2013 — Sec. 12(3) (Name on Official Documents) & Sec. 152 (DIN)',
      recommendedAction: 'Confirm exact CIN from Certificate of Incorporation and verify whether S1077 (₹300/share) included a Sec. 56(2)(viib) / Rule 11UA valuation report.'
    },
    beforeSnippet: 'Brief: "Tarangini Private Limited"\nJSON:  "Tarangini Packaging Private Limited"\nEvent financial_year: null',
    afterSnippet: 'Official name displayed prominently with alias note; all event dates mapped to Indian FY (Apr–Mar).'
  },
  {
    code: 'AUD-09',
    severity: 'LOW',
    category: 'Filing Timeliness',
    affectedIds: ['S1129'],
    affectedFY: '2019-20',
    title: 'Delayed FY 2019-20 Accounts Filing (January 2021 vs Standard October Window)',
    plainEnglish: {
      whatWasWrong: 'Every other year’s Accounts were filed at the end of October, but FY 2019-20 Accounts were filed on 12 January 2021 — over 2 months later.',
      howWeFixedIt: 'Flagged S1129 as "Extended / Late Window" in the compliance timeline.',
      whyItMatters: 'During COVID-19, the government extended filing deadlines for FY 2019-20, so this may have been legally valid — but lawyers still verify extension eligibility.'
    },
    caLegalView: {
      accountingImpact: 'Coincides with the company’s second loss-making year (-₹22.60 L net loss; -11.40% margin) and December 2020 board transition.',
      legalRisk: 'Needs verification that AGM extension / MCA COVID-19 CFSS/deadline circulars covered the 2021-01-12 filing date without additional fee penalty.',
      statuteRef: 'Companies Act, 2013 — Sec. 96 & Sec. 137 (MCA General Circulars FY 2019-20)',
      recommendedAction: 'Verify ROC Challan / SRN fee breakdown for S1129 to confirm zero late-fee default.'
    },
    beforeSnippet: '{"id": "S1129", "filed": "2021-01-12", "financial_year": "2019-20"}',
    afterSnippet: 'Tagged EXTENDED_LATE (74 days later than typical Oct 30 pattern; verify COVID-19 AGM extension).'
  },
  {
    code: 'AUD-10',
    severity: 'INFO',
    category: 'Governance Continuity',
    affectedIds: ['S1130', 'S1131'],
    affectedFY: '2020-21',
    title: 'Same-Day Director Replacement Preserved Statutory Minimum Board Size',
    plainEnglish: {
      whatWasWrong: 'Not an error, but an important legal milestone: Co-founder Arvind Rao left on 2 December 2020, and Farah Khan joined on the exact same day.',
      howWeFixedIt: 'Highlighted in the Governance & Legal Timeline as compliant same-day continuity.',
      whyItMatters: 'A Private Limited company in India must always have at least 2 directors. Replacing Arvind Rao on the same day kept the board legally compliant.'
    },
    caLegalView: {
      accountingImpact: 'Occurred mid-way through the unfiled FY 2020-21; verify related-party settlements with outgoing director Arvind Rao.',
      legalRisk: 'Compliant with minimum 2-director threshold under Sec. 149(1); confirm DIR-11 / DIR-12 filings and handover of statutory registers.',
      statuteRef: 'Companies Act, 2013 — Sec. 149(1) & Sec. 168/170 (DIR-12)',
      recommendedAction: 'Inspect Board Minutes dated 2020-12-02 and resignation letter of Arvind Rao for any indemnity/release clauses.'
    },
    beforeSnippet: 'S1130 Director left: Arvind Rao (2020-12-02)\nS1131 Director joined: Farah Khan (2020-12-02)',
    afterSnippet: 'Verified 2-director continuity: Meera Joshi (Founder) + Farah Khan (Appointed 2020-12-02).'
  }
];

const output = {
  metadata: {
    generatedAt: new Date().toISOString(),
    sourceFile: 'data/raw_filings.json',
    companyOfficialName: rawData.company,
    companyBriefAlias: 'Tarangini Private Limited',
    syntheticDataNote: rawData.note,
    totalRawRecords: rawData.filings.length,
    totalAuditFindings: auditFindings.length,
  },
  analyticsSummary,
  annualFinancials,
  cleanedFilings,
  auditFindings,
};

fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');
console.log('Successfully generated data/cleaned_dataset.json');
console.log('Summary:', JSON.stringify(analyticsSummary, null, 2));
