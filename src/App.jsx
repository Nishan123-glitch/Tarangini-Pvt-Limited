import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileWarning,
  TrendingUp,
  Scale,
  Database,
} from 'lucide-react';
import rawJson from '../data/raw_filings.json';
import cleanedJson from '../data/cleaned_dataset.json';
import HeaderControls from './components/HeaderControls';
import ExecutiveOverview from './components/ExecutiveOverview';
import AuditMistakesLab from './components/AuditMistakesLab';
import FinancialAnalytics from './components/FinancialAnalytics';
import ComplianceGovernance from './components/ComplianceGovernance';
import EvidenceVault from './components/EvidenceVault';

const TABS = [
  { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
  {
    id: 'audit',
    label: 'Mistakes & Corrections Lab',
    icon: FileWarning,
    badge: String(cleanedJson.auditFindings.length),
    badgeTone: 'rose',
  },
  { id: 'financials', label: 'Financials & Instability', icon: TrendingUp },
  { id: 'compliance', label: 'Legal & Compliance', icon: Scale },
  {
    id: 'evidence',
    label: 'Raw vs Cleaned Vault',
    icon: Database,
    badge: String(rawJson.filings.length),
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [audienceMode, setAudienceMode] = useState('dual');
  const [unit, setUnit] = useState('lakhs');
  const [datasetMode, setDatasetMode] = useState('cleaned');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <HeaderControls
        audienceMode={audienceMode}
        setAudienceMode={setAudienceMode}
        unit={unit}
        setUnit={setUnit}
        datasetMode={datasetMode}
        setDatasetMode={setDatasetMode}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        tabs={TABS}
        rawJson={rawJson}
        cleanedJson={cleanedJson}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <ExecutiveOverview
            cleanedJson={cleanedJson}
            unit={unit}
            datasetMode={datasetMode}
            setDatasetMode={setDatasetMode}
            audienceMode={audienceMode}
            onNavigateTab={setActiveTab}
          />
        )}
        {activeTab === 'audit' && (
          <AuditMistakesLab cleanedJson={cleanedJson} audienceMode={audienceMode} />
        )}
        {activeTab === 'financials' && (
          <FinancialAnalytics
            cleanedJson={cleanedJson}
            unit={unit}
            audienceMode={audienceMode}
          />
        )}
        {activeTab === 'compliance' && (
          <ComplianceGovernance
            cleanedJson={cleanedJson}
            audienceMode={audienceMode}
          />
        )}
        {activeTab === 'evidence' && (
          <EvidenceVault rawJson={rawJson} cleanedJson={cleanedJson} unit={unit} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            <strong className="text-slate-700">{cleanedJson.metadata.companyOfficialName}</strong>{' '}
            · Legal &amp; Financial Intelligence Portal ·{' '}
            <span className="italic">{rawJson.note}</span>
          </p>
          <p className="font-mono text-[11px] text-slate-400">
            Raw evidence preserved ({rawJson.filings.length} records) · {cleanedJson.auditFindings.length} audit findings logged
          </p>
        </div>
      </footer>
    </div>
  );
}
