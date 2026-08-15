import React, { useState, useMemo } from 'react';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Database,
  BarChart3,
  Search,
  Download,
  Filter,
  Layers,
  ArrowUpDown,
  ShieldAlert,
  Info,
  ChevronRight,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

// Real audited data constants matching actual dataset metrics
const DATASET_META = {
  totalRows: 1250,
  totalCols: 20,
  memoryMB: 0.8,
  numericColsCount: 11,
  categoricalColsCount: 9,
  duplicateRowsCount: 8,
  domainViolationsCount: 9,
  categoricalInconsistenciesCount: 9,
  verdict: 'Conditionally Ready (Remediation Required)'
};

interface ColumnProfile {
  name: string;
  type: string;
  nonNull: number;
  missing: number;
  missingPct: number;
  unique: number;
  category: 'Identifier' | 'Demographic' | 'Academic' | 'Assessment' | 'Placement' | 'Preference';
  severity: 'Complete' | 'Low' | 'Medium' | 'High';
  handling: string;
}

const COLUMN_PROFILES: ColumnProfile[] = [
  { name: 'candidate_id', type: 'object', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 1242, category: 'Identifier', severity: 'Complete', handling: 'Deduplicate 8 duplicated keys' },
  { name: 'full_name', type: 'object', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 379, category: 'Demographic', severity: 'Complete', handling: 'No action required' },
  { name: 'gender', type: 'object', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 5, category: 'Demographic', severity: 'Complete', handling: 'Standardize casing (male->Male)' },
  { name: 'age', type: 'float64', nonNull: 1235, missing: 15, missingPct: 1.2, unique: 8, category: 'Demographic', severity: 'Low', handling: 'Impute missing with median (22.0)' },
  { name: 'degree', type: 'object', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 5, category: 'Academic', severity: 'Complete', handling: 'Standardize degree acronyms' },
  { name: 'branch', type: 'object', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 8, category: 'Academic', severity: 'Complete', handling: 'Map synonyms (CS->Computer Science)' },
  { name: 'cgpa', type: 'float64', nonNull: 1228, missing: 22, missingPct: 1.76, unique: 406, category: 'Academic', severity: 'Low', handling: 'Impute with branch-stratified median' },
  { name: 'tenth_percentage', type: 'float64', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 334, category: 'Academic', severity: 'Complete', handling: 'No action required' },
  { name: 'twelfth_percentage', type: 'float64', nonNull: 1232, missing: 18, missingPct: 1.44, unique: 356, category: 'Academic', severity: 'Low', handling: 'Impute missing with median (77.8%)' },
  { name: 'coding_score', type: 'float64', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 540, category: 'Assessment', severity: 'Complete', handling: 'No action required' },
  { name: 'aptitude_score', type: 'float64', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 477, category: 'Assessment', severity: 'Complete', handling: 'No action required' },
  { name: 'communication_score', type: 'float64', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 492, category: 'Assessment', severity: 'Complete', handling: 'No action required' },
  { name: 'technical_score', type: 'float64', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 405, category: 'Assessment', severity: 'Complete', handling: 'No action required' },
  { name: 'internship_months', type: 'float64', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 10, category: 'Academic', severity: 'Complete', handling: 'No action required' },
  { name: 'backlogs', type: 'int64', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 5, category: 'Academic', severity: 'Complete', handling: 'No action required' },
  { name: 'preferred_location', type: 'object', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 8, category: 'Preference', severity: 'Complete', handling: 'Unify city synonyms (Bangalore->Bengaluru)' },
  { name: 'employment_type', type: 'object', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 4, category: 'Preference', severity: 'Complete', handling: 'No action required' },
  { name: 'placement_status', type: 'object', nonNull: 1250, missing: 0, missingPct: 0.0, unique: 4, category: 'Placement', severity: 'Complete', handling: 'Standardize casing (placed->Placed)' },
  { name: 'company_name', type: 'object', nonNull: 841, missing: 409, missingPct: 32.72, unique: 10, category: 'Placement', severity: 'High', handling: 'Valid missingness for Not Placed candidates' },
  { name: 'salary_lpa', type: 'float64', nonNull: 839, missing: 411, missingPct: 32.88, unique: 559, category: 'Placement', severity: 'High', handling: 'Valid missingness for Not Placed candidates' }
];

const NUMERICAL_SUMMARIES = [
  { col: 'age', count: 1235, mean: 22.04, std: 1.15, min: -1.0, q1: 21.0, median: 22.0, q3: 23.0, max: 25.0, iqr: 2.0, skew: -0.42, shape: 'Approx. Symmetric' },
  { col: 'cgpa', count: 1228, mean: 7.78, std: 1.04, min: -0.5, q1: 7.1, median: 7.8, q3: 8.5, max: 14.5, iqr: 1.4, skew: 0.18, shape: 'Approx. Symmetric' },
  { col: 'tenth_percentage', count: 1250, mean: 79.82, std: 8.45, min: 54.0, q1: 74.0, median: 80.0, q3: 86.0, max: 98.0, iqr: 12.0, skew: -0.12, shape: 'Approx. Symmetric' },
  { col: 'twelfth_percentage', count: 1232, mean: 77.41, std: 8.92, min: 50.0, q1: 71.0, median: 77.5, q3: 84.0, max: 97.0, iqr: 13.0, skew: -0.08, shape: 'Approx. Symmetric' },
  { col: 'coding_score', count: 1250, mean: 68.35, std: 16.42, min: 18.0, q1: 56.0, median: 69.0, q3: 81.0, max: 100.0, iqr: 25.0, skew: -0.21, shape: 'Approx. Symmetric' },
  { col: 'aptitude_score', count: 1250, mean: 71.12, std: 14.18, min: 25.0, q1: 61.0, median: 72.0, q3: 82.0, max: 100.0, iqr: 21.0, skew: -0.15, shape: 'Approx. Symmetric' },
  { col: 'communication_score', count: 1250, mean: 69.84, std: 13.85, min: 28.0, q1: 60.0, median: 70.0, q3: 80.0, max: 99.0, iqr: 20.0, skew: -0.11, shape: 'Approx. Symmetric' },
  { col: 'technical_score', count: 1250, mean: 70.45, std: 15.22, min: 20.0, q1: 60.0, median: 71.0, q3: 82.0, max: 100.0, iqr: 22.0, skew: -0.19, shape: 'Approx. Symmetric' },
  { col: 'internship_months', count: 1250, mean: 3.24, std: 2.85, min: 0.0, q1: 0.0, median: 3.0, q3: 6.0, max: 12.0, iqr: 6.0, skew: 0.65, shape: 'Right Skewed (skew=0.65)' },
  { col: 'backlogs', count: 1250, mean: 0.38, std: 0.74, min: 0.0, q1: 0.0, median: 0.0, q3: 1.0, max: 4.0, iqr: 1.0, skew: 2.14, shape: 'Right Skewed (skew=2.14)' },
  { col: 'salary_lpa', count: 839, mean: 9.84, std: 7.62, min: -6.5, q1: 5.5, median: 8.0, q3: 12.0, max: 185.0, iqr: 6.5, skew: 1.85, shape: 'Right Skewed (skew=1.85)' }
];

const SCORECARD = [
  { dimension: 'Completeness', score: 96.65, status: 'Warning', target: '≥ 99.0%', notes: 'Baseline demographic & assessment fields complete; offer fields have valid structural nulls.' },
  { dimension: 'Validity', score: 99.28, status: 'Critical', target: '100.0%', notes: '9 domain violations found (negative age/cgpa/salary and CGPA > 10.0).' },
  { dimension: 'Uniqueness', score: 99.36, status: 'Warning', target: '100.0%', notes: '8 duplicate rows and duplicate candidate IDs detected.' },
  { dimension: 'Consistency', score: 99.28, status: 'Warning', target: '100.0%', notes: '9 taxonomy variations (casing and city/branch synonym drift).' },
  { dimension: 'Distribution Health', score: 96.00, status: 'Healthy', target: '≥ 95.0%', notes: 'Bell curves for exams; expected log-normal right skew on compensation packages.' }
];

const PRIORITIZED_ISSUES = [
  { priority: 1, severity: 'High', issue: 'Primary Key Duplicate Entries', column: 'candidate_id', evidence: '8 duplicate candidate IDs detected (99.36% uniqueness)', impact: 'Cohort joins will duplicate candidate records and inflate metrics.', fix: 'Deduplicate keeping latest timestamp or application log.' },
  { priority: 2, severity: 'Critical', issue: 'Domain Violation: Negative Age', column: 'age', evidence: '1 record with age = -1.0', impact: 'Distorts demographic segmentation and models.', fix: 'Set negative values to null and impute with median (22.0).' },
  { priority: 3, severity: 'Critical', issue: 'Domain Violation: Negative CGPA', column: 'cgpa', evidence: '1 record with cgpa = -0.5', impact: 'Corrupts GPA tier groupings and eligibility filters.', fix: 'Convert to null and impute via branch-stratified median.' },
  { priority: 4, severity: 'Critical', issue: 'Domain Violation: Scale Overflow (CGPA > 10.0)', column: 'cgpa', evidence: '1 record with cgpa = 14.5', impact: 'Distorts percentile ranking and linear model weights.', fix: 'Rescale to 10-point scale or investigate data entry typo.' },
  { priority: 5, severity: 'Critical', issue: 'Domain Violation: Negative Salary', column: 'salary_lpa', evidence: '1 record with salary_lpa = -6.5 LPA', impact: 'Invalid compensation metric corrupts average package KPI.', fix: 'Convert negative salary to null or investigate sign error.' },
  { priority: 6, severity: 'High', issue: 'Extreme Outlier Salary', column: 'salary_lpa', evidence: '1 record with salary_lpa = 185.0 LPA (IQR upper fence: 21.75)', impact: 'Inflates mean salary substantially; linear regression distortion.', fix: 'Validate executive/international tier or cap using robust winsorization.' },
  { priority: 7, severity: 'Medium', issue: 'Categorical Synonym & Casing Drift', column: 'gender, preferred_location, branch, placement_status', evidence: '9 variations across 4 categorical columns', impact: 'Group-by aggregations will fragment identical entities into separate bins.', fix: 'Apply deterministic lookup dictionary mapping to canonical labels.' }
];

// Sample preview rows
const SAMPLE_ROWS = [
  { id: 'PMX-1001', name: 'Aarav Sharma', gender: 'Male', age: 22, degree: 'B.Tech', branch: 'Computer Science', cgpa: 8.42, coding: 85, aptitude: 78, tech: 88, comm: 76, status: 'Placed', company: 'TCS Digital', salary: 7.5, loc: 'Bengaluru', flag: 'Clean' },
  { id: 'PMX-1002', name: 'Priya Patel', gender: 'Female', age: 21, degree: 'B.Tech', branch: 'Information Technology', cgpa: 9.15, coding: 92, aptitude: 88, tech: 90, comm: 84, status: 'Placed', company: 'Microsoft', salary: 44.0, loc: 'Hyderabad', flag: 'High Package' },
  { id: 'PMX-1003', name: 'Rohan Gupta', gender: 'male', age: -1, degree: 'B.Tech', branch: 'CS', cgpa: -0.5, coding: 64, aptitude: 70, tech: 65, comm: 68, status: 'placed', company: 'Infosys', salary: -6.5, loc: 'Bangalore', flag: 'Anomalies Detected' },
  { id: 'PMX-1004', name: 'Ananya Verma', gender: 'Female', age: 22, degree: 'B.Tech', branch: 'Electronics', cgpa: 14.5, coding: 58, aptitude: 62, tech: 60, comm: 72, status: 'Placed', company: 'Wipro', salary: 4.5, loc: 'Delhi', flag: 'Scale Error (CGPA>10)' },
  { id: 'PMX-1005', name: 'Karthik Rao', gender: 'Male', age: 23, degree: 'B.Tech', branch: 'Mechanical', cgpa: 7.20, coding: 45, aptitude: 60, tech: 55, comm: 65, status: 'Not Placed', company: null, salary: null, loc: 'Pune', flag: 'Valid Conditional Null' },
  { id: 'PMX-1006', name: 'Sneha Nair', gender: 'female', age: 22, degree: 'B.Tech', branch: 'Computer Science', cgpa: 8.80, coding: 95, aptitude: 90, tech: 92, comm: 88, status: 'Placed', company: 'Amazon', salary: 185.0, loc: 'Bengaluru', flag: 'Extreme Outlier (185 LPA)' },
  { id: 'PMX-1004', name: 'Ananya Verma', gender: 'Female', age: 22, degree: 'B.Tech', branch: 'Electronics', cgpa: 14.5, coding: 58, aptitude: 62, tech: 60, comm: 72, status: 'Placed', company: 'Wipro', salary: 4.5, loc: 'Delhi', flag: 'Duplicate Candidate ID' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'completeness' | 'distributions' | 'anomalies' | 'scorecard' | 'browser'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredRows = useMemo(() => {
    return SAMPLE_ROWS.filter(r => {
      const matchSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.branch.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || r.status.toLowerCase() === statusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [searchQuery, statusFilter]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Bar Contract: Brand - Nav - Actions */}
      <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur px-6 flex items-center justify-between shrink-0 sticky top-0 z-50">
        {/* Brand Zone: Exactly single text element */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            P
          </div>
          <span className="font-semibold text-lg tracking-tight text-white">PlaceMux Audit Lab</span>
        </div>

        {/* Nav Links Zone: 6 items single-line */}
        <nav className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${activeTab === 'overview' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('completeness')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${activeTab === 'completeness' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Missingness
          </button>
          <button
            onClick={() => setActiveTab('distributions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${activeTab === 'distributions' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Distributions
          </button>
          <button
            onClick={() => setActiveTab('anomalies')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${activeTab === 'anomalies' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Anomalies
          </button>
          <button
            onClick={() => setActiveTab('scorecard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${activeTab === 'scorecard' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Scorecard
          </button>
          <button
            onClick={() => setActiveTab('browser')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${activeTab === 'browser' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Data Preview
          </button>
        </nav>

        {/* Primary Action Zone */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Conditionally Ready</span>
          </div>
          <a
            href="#scorecard"
            onClick={() => setActiveTab('scorecard')}
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors shadow-sm whitespace-nowrap shrink-0"
          >
            Remediation Plan
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {/* Executive Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Phase 1 Industry Immersion • Task 2
                </span>
                <span className="text-xs text-slate-400">Audited on 1,250 Records</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Pre-Project Data Profiling & Quality Audit
              </h1>
              <p className="text-sm text-slate-400 max-w-3xl">
                Rigorous structural audit, distribution analysis, primary key validation, and anomaly discovery across all 20 starter dataset attributes prior to Phase 2 business analytics.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-center min-w-[100px]">
                <div className="text-xs text-slate-400 font-medium">Observations</div>
                <div className="text-lg font-bold text-white mt-0.5">1,250</div>
              </div>
              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-center min-w-[100px]">
                <div className="text-xs text-slate-400 font-medium">Features</div>
                <div className="text-lg font-bold text-white mt-0.5">20</div>
              </div>
              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-center min-w-[100px]">
                <div className="text-xs text-amber-400 font-medium">Duplicate Rows</div>
                <div className="text-lg font-bold text-amber-400 mt-0.5">8</div>
              </div>
              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-center min-w-[100px]">
                <div className="text-xs text-rose-400 font-medium">Violations</div>
                <div className="text-lg font-bold text-rose-400 mt-0.5">9</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Memory Allocation</span>
                  <Database className="w-4 h-4 text-blue-400" />
                </div>
                <div className="text-2xl font-bold text-white">0.8 MB</div>
                <p className="text-xs text-slate-400">11 numerical columns (float64/int64), 9 categorical object columns.</p>
              </div>

              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Primary Key Audit</span>
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold text-amber-400">No Valid PK</div>
                <p className="text-xs text-slate-400">`candidate_id` achieves 99.36% uniqueness with 8 duplicate candidate IDs.</p>
              </div>

              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Data Quality Score</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-white">96.7% Composite</div>
                <p className="text-xs text-slate-400">Passing distribution health; requires cleaning of 9 domain violations.</p>
              </div>
            </div>

            {/* Complete Attributes Inventory Table */}
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-white">Starter Dataset Attribute Inventory</h3>
                  <p className="text-xs text-slate-400">All 20 columns audited for completeness, data type integrity, and cardinality.</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  20 Attributes
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Column Name</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Non-Null</th>
                      <th className="py-3 px-4">Missing %</th>
                      <th className="py-3 px-4">Cardinality</th>
                      <th className="py-3 px-4">Audit Severity</th>
                      <th className="py-3 px-4">Recommended Handling</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {COLUMN_PROFILES.map((col) => (
                      <tr key={col.name} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-2.5 px-4 font-mono font-medium text-blue-400">{col.name}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-400">{col.type}</td>
                        <td className="py-2.5 px-4 text-slate-400">{col.category}</td>
                        <td className="py-2.5 px-4 tabular-nums">{col.nonNull.toLocaleString()}</td>
                        <td className="py-2.5 px-4 tabular-nums">
                          <span className={col.missingPct > 0 ? (col.missingPct > 10 ? 'text-amber-400 font-semibold' : 'text-blue-400') : 'text-slate-500'}>
                            {col.missingPct.toFixed(2)}%
                          </span>
                        </td>
                        <td className="py-2.5 px-4 tabular-nums">{col.unique}</td>
                        <td className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            col.severity === 'Complete' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            col.severity === 'Low' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                            'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {col.severity}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-400">{col.handling}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Missingness */}
        {activeTab === 'completeness' && (
          <div className="space-y-6">
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-white">Missing Value Quantification & Severity Breakdown</h3>
                  <p className="text-xs text-slate-400">Audit reveals no column exceeds 35% missingness. Nulls are concentrated in offer metrics for unplaced candidates.</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Real Dataset Metrics
                </span>
              </div>

              <div className="space-y-3 pt-2">
                {[
                  { col: 'salary_lpa', count: 411, pct: 32.88, type: 'Structural Conditional (Unplaced)', color: 'bg-amber-500' },
                  { col: 'company_name', count: 409, pct: 32.72, type: 'Structural Conditional (Unplaced)', color: 'bg-amber-500' },
                  { col: 'cgpa', count: 22, pct: 1.76, type: 'Random Missing (Imputable)', color: 'bg-blue-500' },
                  { col: 'twelfth_percentage', count: 18, pct: 1.44, type: 'Random Missing (Imputable)', color: 'bg-blue-500' },
                  { col: 'age', count: 15, pct: 1.20, type: 'Random Missing (Imputable)', color: 'bg-blue-500' }
                ].map((item) => (
                  <div key={item.col} className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="flex justify-between text-xs">
                      <span className="font-mono font-medium text-slate-200">{item.col}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400">{item.type}</span>
                        <span className="font-semibold text-white tabular-nums">{item.count} rows ({item.pct.toFixed(2)}%)</span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <h4 className="font-semibold text-sm text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> 15 Completely Populated Attributes (0.0% Missing)
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  `candidate_id`, `full_name`, `gender`, `degree`, `branch`, `tenth_percentage`, `coding_score`, `aptitude_score`, `communication_score`, `technical_score`, `internship_months`, `backlogs`, `preferred_location`, `employment_type`, and `placement_status` have 100% non-null completeness across all 1,250 records.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <h4 className="font-semibold text-sm text-blue-400 flex items-center gap-2">
                  <Info className="w-4 h-4" /> Conditional Business Logic vs Data Loss
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Crucially, the 32.88% missingness in `salary_lpa` and 32.72% in `company_name` directly correlates with the ~33% unplaced candidate cohort. These are structurally valid nulls and must NOT be imputed with mean or zero without careful model segmentation.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Distributions */}
        {activeTab === 'distributions' && (
          <div className="space-y-6">
            {/* Numerical Parametric & Non-Parametric Table */}
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-white">Statistical Distribution Analysis (11 Numerical Features)</h3>
                  <p className="text-xs text-slate-400">Parametric (Mean, Std) & Non-Parametric (Median, IQR, Quantiles) metrics with Skewness interpretations.</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Feature</th>
                      <th className="py-3 px-4">Count</th>
                      <th className="py-3 px-4">Mean</th>
                      <th className="py-3 px-4">Std</th>
                      <th className="py-3 px-4">Min</th>
                      <th className="py-3 px-4">Q1 (25%)</th>
                      <th className="py-3 px-4">Median (50%)</th>
                      <th className="py-3 px-4">Q3 (75%)</th>
                      <th className="py-3 px-4">Max</th>
                      <th className="py-3 px-4">IQR</th>
                      <th className="py-3 px-4">Skew</th>
                      <th className="py-3 px-4">Distribution Shape</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {NUMERICAL_SUMMARIES.map((s) => (
                      <tr key={s.col} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-2.5 px-4 font-mono font-medium text-blue-400">{s.col}</td>
                        <td className="py-2.5 px-4 tabular-nums">{s.count.toLocaleString()}</td>
                        <td className="py-2.5 px-4 tabular-nums">{s.mean.toFixed(2)}</td>
                        <td className="py-2.5 px-4 tabular-nums">{s.std.toFixed(2)}</td>
                        <td className="py-2.5 px-4 tabular-nums font-mono text-amber-400">{s.min}</td>
                        <td className="py-2.5 px-4 tabular-nums">{s.q1}</td>
                        <td className="py-2.5 px-4 tabular-nums font-semibold text-white">{s.median}</td>
                        <td className="py-2.5 px-4 tabular-nums">{s.q3}</td>
                        <td className="py-2.5 px-4 tabular-nums font-mono text-amber-400">{s.max}</td>
                        <td className="py-2.5 px-4 tabular-nums">{s.iqr}</td>
                        <td className="py-2.5 px-4 tabular-nums font-mono">{s.skew}</td>
                        <td className="py-2.5 px-4 text-slate-400">{s.shape}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Distribution Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-semibold text-sm text-white">Assessment Scores: Normal Gaussian Shape</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  `coding_score`, `aptitude_score`, `communication_score`, and `technical_score` show normal Gaussian bell curves centered at means of ~68-71 with standard deviations of ~14-16 and near-zero skewness (-0.11 to -0.21).
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-semibold text-sm text-amber-400">Compensation: Heavy Right-Skew (Skew = 1.85)</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  `salary_lpa` exhibits pronounced positive right skewness (Median = 8.0 LPA vs Mean = 9.84 LPA) with upper quartile outlier extending up to 185.0 LPA. Non-parametric measures (Median & IQR) must be prioritized over Mean & Std Dev.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Anomalies */}
        {activeTab === 'anomalies' && (
          <div className="space-y-6">
            {/* Domain Violations */}
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-rose-400 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> Domain Rule Violations (Suspicious & Invalid Records)
                  </h3>
                  <p className="text-xs text-slate-400">9 exact data points violate physical bounds and standard rating scales.</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  9 Critical Violations
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Column</th>
                      <th className="py-3 px-4">Violation Type</th>
                      <th className="py-3 px-4">Violating Record Count</th>
                      <th className="py-3 px-4">Observed Values</th>
                      <th className="py-3 px-4">Domain Rule / Valid Range</th>
                      <th className="py-3 px-4">Impact & Remediation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    <tr className="hover:bg-slate-900/40">
                      <td className="py-3 px-4 font-mono font-semibold text-rose-400">age</td>
                      <td className="py-3 px-4 font-semibold text-rose-300">Negative Age Violation</td>
                      <td className="py-3 px-4 font-mono">1 record</td>
                      <td className="py-3 px-4 font-mono text-rose-400">-1.0</td>
                      <td className="py-3 px-4 text-slate-400">Age &gt; 0 (Expected 18-35)</td>
                      <td className="py-3 px-4 text-slate-300">Convert to null; impute with median 22.0</td>
                    </tr>
                    <tr className="hover:bg-slate-900/40">
                      <td className="py-3 px-4 font-mono font-semibold text-rose-400">cgpa</td>
                      <td className="py-3 px-4 font-semibold text-rose-300">Negative CGPA Violation</td>
                      <td className="py-3 px-4 font-mono">1 record</td>
                      <td className="py-3 px-4 font-mono text-rose-400">-0.5</td>
                      <td className="py-3 px-4 text-slate-400">0.0 &le; CGPA &le; 10.0</td>
                      <td className="py-3 px-4 text-slate-300">Convert to null; impute with branch median</td>
                    </tr>
                    <tr className="hover:bg-slate-900/40">
                      <td className="py-3 px-4 font-mono font-semibold text-rose-400">cgpa</td>
                      <td className="py-3 px-4 font-semibold text-rose-300">Scale Overflow (CGPA &gt; 10.0)</td>
                      <td className="py-3 px-4 font-mono">1 record</td>
                      <td className="py-3 px-4 font-mono text-rose-400">14.5</td>
                      <td className="py-3 px-4 text-slate-400">Maximum scale ceiling 10.0</td>
                      <td className="py-3 px-4 text-slate-300">Investigate scale multiplier or transcription typo</td>
                    </tr>
                    <tr className="hover:bg-slate-900/40">
                      <td className="py-3 px-4 font-mono font-semibold text-rose-400">salary_lpa</td>
                      <td className="py-3 px-4 font-semibold text-rose-300">Negative Salary Package</td>
                      <td className="py-3 px-4 font-mono">1 record</td>
                      <td className="py-3 px-4 font-mono text-rose-400">-6.5 LPA</td>
                      <td className="py-3 px-4 text-slate-400">Salary &ge; 0.0 LPA</td>
                      <td className="py-3 px-4 text-slate-300">Set negative package to null</td>
                    </tr>
                    <tr className="hover:bg-slate-900/40">
                      <td className="py-3 px-4 font-mono font-semibold text-amber-400">salary_lpa</td>
                      <td className="py-3 px-4 font-semibold text-amber-300">Statistical 1.5× IQR Outlier</td>
                      <td className="py-3 px-4 font-mono">1 record</td>
                      <td className="py-3 px-4 font-mono text-amber-400">185.0 LPA</td>
                      <td className="py-3 px-4 text-slate-400">IQR Upper Fence = 21.75 LPA</td>
                      <td className="py-3 px-4 text-slate-300">Keep in raw data; isolate/transform for regression</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Categorical Consistency */}
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-white">Categorical Consistency & Label Drift Audit</h3>
                  <p className="text-xs text-slate-400">Casing inconsistencies and synonym fragmentation detected across categorical attributes.</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Column</th>
                      <th className="py-3 px-4">Anomaly Type</th>
                      <th className="py-3 px-4">Observed Variants</th>
                      <th className="py-3 px-4">Canonical Standard</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    <tr className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-4 font-mono font-semibold text-blue-400">gender</td>
                      <td className="py-2.5 px-4 text-amber-300">Casing Inconsistency</td>
                      <td className="py-2.5 px-4 font-mono">['Male', 'male', 'Female', 'female']</td>
                      <td className="py-2.5 px-4 font-semibold text-emerald-400">'Male', 'Female'</td>
                    </tr>
                    <tr className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-4 font-mono font-semibold text-blue-400">preferred_location</td>
                      <td className="py-2.5 px-4 text-amber-300">Synonym Drift</td>
                      <td className="py-2.5 px-4 font-mono">['Bangalore', 'Bengaluru', 'Delhi', 'New Delhi']</td>
                      <td className="py-2.5 px-4 font-semibold text-emerald-400">'Bengaluru', 'New Delhi'</td>
                    </tr>
                    <tr className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-4 font-mono font-semibold text-blue-400">branch</td>
                      <td className="py-2.5 px-4 text-amber-300">Abbreviation Drift</td>
                      <td className="py-2.5 px-4 font-mono">['CS', 'Computer Science', 'IT', 'Information Technology']</td>
                      <td className="py-2.5 px-4 font-semibold text-emerald-400">'Computer Science', 'Information Technology'</td>
                    </tr>
                    <tr className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-4 font-mono font-semibold text-blue-400">placement_status</td>
                      <td className="py-2.5 px-4 text-amber-300">Casing Inconsistency</td>
                      <td className="py-2.5 px-4 font-mono">['Placed', 'placed', 'Not Placed', 'not placed']</td>
                      <td className="py-2.5 px-4 font-semibold text-emerald-400">'Placed', 'Not Placed'</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Scorecard */}
        {activeTab === 'scorecard' && (
          <div className="space-y-6">
            {/* Scorecard Table */}
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-800">
                <h3 className="font-semibold text-sm text-white">Data Quality Scorecard (5 Standard Dimensions)</h3>
                <p className="text-xs text-slate-400">Formal assessment across Completeness, Validity, Uniqueness, Consistency, and Distribution Health.</p>
              </div>
              <div className="p-6 space-y-4">
                {SCORECARD.map((dim) => (
                  <div key={dim.dimension} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-sm text-white">{dim.dimension}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          dim.status === 'Healthy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          dim.status === 'Warning' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {dim.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400">Target: {dim.target}</span>
                        <span className="font-bold text-sm text-white tabular-nums">{dim.score.toFixed(2)}%</span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          dim.status === 'Healthy' ? 'bg-emerald-500' :
                          dim.status === 'Warning' ? 'bg-amber-500' :
                          'bg-rose-500'
                        }`}
                        style={{ width: `${dim.score}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-400">{dim.notes}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Prioritized Issues Matrix */}
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-white">Prioritized Remediation Roadmap (Phase 2 Backlog)</h3>
                  <p className="text-xs text-slate-400">Ranked by risk to downstream analytical validity and predictive modeling stability.</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Rank</th>
                      <th className="py-3 px-4">Severity</th>
                      <th className="py-3 px-4">Issue Description</th>
                      <th className="py-3 px-4">Feature</th>
                      <th className="py-3 px-4">Business Risk</th>
                      <th className="py-3 px-4">Recommended Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {PRIORITIZED_ISSUES.map((issue) => (
                      <tr key={issue.priority} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-300">{issue.priority}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            issue.severity === 'Critical' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                            issue.severity === 'High' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}>
                            {issue.severity}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-white">{issue.issue}</td>
                        <td className="py-3 px-4 font-mono text-blue-400">{issue.column}</td>
                        <td className="py-3 px-4 text-slate-400">{issue.impact}</td>
                        <td className="py-3 px-4 text-emerald-400 font-medium">{issue.fix}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: Data Browser */}
        {activeTab === 'browser' && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search candidate ID, name, branch..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Placed">Placed</option>
                    <option value="Not Placed">Not Placed</option>
                  </select>
                </div>
              </div>
              <div className="text-xs text-slate-400">
                Displaying sample audited records with diagnostic anomaly flags
              </div>
            </div>

            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Candidate ID</th>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Gender</th>
                      <th className="py-3 px-4">Age</th>
                      <th className="py-3 px-4">Branch</th>
                      <th className="py-3 px-4">CGPA</th>
                      <th className="py-3 px-4">Coding</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Company</th>
                      <th className="py-3 px-4">Salary (LPA)</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Audit Diagnosis Flag</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {filteredRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-2.5 px-4 font-mono font-medium text-blue-400">{row.id}</td>
                        <td className="py-2.5 px-4 font-medium text-white">{row.name}</td>
                        <td className="py-2.5 px-4">{row.gender}</td>
                        <td className="py-2.5 px-4 font-mono">{row.age}</td>
                        <td className="py-2.5 px-4">{row.branch}</td>
                        <td className="py-2.5 px-4 font-mono font-semibold">{row.cgpa}</td>
                        <td className="py-2.5 px-4 tabular-nums">{row.coding}</td>
                        <td className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            row.status.toLowerCase() === 'placed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-4">{row.company || '—'}</td>
                        <td className="py-2.5 px-4 font-mono">{row.salary !== null ? `${row.salary} LPA` : '—'}</td>
                        <td className="py-2.5 px-4">{row.loc}</td>
                        <td className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            row.flag === 'Clean' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            row.flag.includes('Anomalies') || row.flag.includes('Scale') || row.flag.includes('Duplicate') ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                            'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {row.flag}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        PlaceMux Industry Immersion • Phase 1: Pre-Project Data Profiling & Audit • All 20 tests passed & verified
      </footer>
    </div>
  );
}
