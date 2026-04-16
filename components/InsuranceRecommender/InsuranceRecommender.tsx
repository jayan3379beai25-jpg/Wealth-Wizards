'use client';
import { useState } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Landmark,
  Bitcoin,
  BarChart2,
  Banknote,
  Layers,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
type RiskLevel = 'Low' | 'Medium' | 'High';
type Budget = '1000' | '5000' | '10000' | 'custom';

interface Recommendation {
  title: string;
  explanation: string;
  risk: RiskLevel;
  category: 'Insurance' | 'Investment';
  icon: React.ReactNode;
  expectedReturn?: string;
  minInvestment?: string;
}

/* ─────────────────────────────────────────────
   Data
───────────────────────────────────────────── */
const recommendationData: Record<RiskLevel, Recommendation[]> = {
  Low: [
    {
      title: 'Fixed Deposits (FD)',
      explanation:
        'Bank-backed savings instrument offering guaranteed returns, fully insured up to ₹5 lakh by DICGC. Ideal for capital preservation with predictable income.',
      risk: 'Low',
      category: 'Investment',
      icon: <Banknote className="w-5 h-5" />,
      expectedReturn: '6.5–7.5% p.a.',
      minInvestment: '₹1,000',
    },
    {
      title: 'Government Bonds (G-Secs)',
      explanation:
        'Sovereign debt instruments issued by RBI with zero default risk. Steady coupon payments make them perfect for risk-averse, income-focused investors.',
      risk: 'Low',
      category: 'Investment',
      icon: <Landmark className="w-5 h-5" />,
      expectedReturn: '7.0–7.8% p.a.',
      minInvestment: '₹1,000',
    },
    {
      title: 'Term Life Insurance',
      explanation:
        'Pure protection plan providing a high sum assured at a low premium. No maturity benefit — just clean, affordable life cover for your family.',
      risk: 'Low',
      category: 'Insurance',
      icon: <ShieldCheck className="w-5 h-5" />,
      expectedReturn: 'Protection only',
      minInvestment: '₹500/mo',
    },
    {
      title: 'Post Office Monthly Income Scheme',
      explanation:
        'Government-backed savings scheme offering monthly income payouts. Extremely safe with a fixed interest rate, suitable for retirees and conservative savers.',
      risk: 'Low',
      category: 'Investment',
      icon: <Layers className="w-5 h-5" />,
      expectedReturn: '7.4% p.a.',
      minInvestment: '₹1,500',
    },
  ],
  Medium: [
    {
      title: 'Balanced Mutual Funds',
      explanation:
        'Hybrid funds investing 65% in equity and 35% in debt. Achieve market growth with a cushion of stability — a smart middle-ground for growing wealth.',
      risk: 'Medium',
      category: 'Investment',
      icon: <BarChart2 className="w-5 h-5" />,
      expectedReturn: '10–14% p.a.',
      minInvestment: '₹500 SIP',
    },
    {
      title: 'Debt Mutual Funds',
      explanation:
        'Funds investing in corporate bonds and government securities. Better post-tax returns than FDs over 3+ year horizons with moderate liquidity.',
      risk: 'Medium',
      category: 'Investment',
      icon: <Layers className="w-5 h-5" />,
      expectedReturn: '7–9% p.a.',
      minInvestment: '₹500 SIP',
    },
    {
      title: 'Endowment Insurance Plan',
      explanation:
        'A balanced life insurance policy combining protection with savings. Maturity benefits are paid at the end of the policy term along with bonuses.',
      risk: 'Medium',
      category: 'Insurance',
      icon: <ShieldCheck className="w-5 h-5" />,
      expectedReturn: '5–6% p.a.',
      minInvestment: '₹2,000/mo',
    },
    {
      title: 'National Pension System (NPS)',
      explanation:
        'Government-regulated retirement savings with equity and debt mix. Enjoy tax deductions up to ₹2 lakh and systematic retirement corpus building.',
      risk: 'Medium',
      category: 'Investment',
      icon: <TrendingUp className="w-5 h-5" />,
      expectedReturn: '9–12% p.a.',
      minInvestment: '₹500/mo',
    },
  ],
  High: [
    {
      title: 'Direct Stocks (Equities)',
      explanation:
        'Invest directly in listed companies on NSE/BSE. High growth potential with proportional risk. Suitable for investors with strong market knowledge and long horizons.',
      risk: 'High',
      category: 'Investment',
      icon: <TrendingUp className="w-5 h-5" />,
      expectedReturn: '15–35%+ p.a.',
      minInvestment: '₹1,000+',
    },
    {
      title: 'Cryptocurrency',
      explanation:
        'Digital assets like Bitcoin and Ethereum offering asymmetric return potential. Highly volatile — best as a small portfolio allocation for high-risk tolerant investors.',
      risk: 'High',
      category: 'Investment',
      icon: <Bitcoin className="w-5 h-5" />,
      expectedReturn: 'Variable (high)',
      minInvestment: '₹500',
    },
    {
      title: 'ULIP (Unit Linked Insurance Plan)',
      explanation:
        'Market-linked insurance policy blending investment in equity/debt funds with life cover. Returns depend on market performance — ideal for long-term wealth + protection.',
      risk: 'High',
      category: 'Insurance',
      icon: <ShieldCheck className="w-5 h-5" />,
      expectedReturn: '10–18% p.a.',
      minInvestment: '₹1,500/mo',
    },
    {
      title: 'Small Cap Mutual Funds',
      explanation:
        'Funds targeting high-growth small companies with massive upside. Extremely volatile in the short term but historically outperform over 7+ year investment periods.',
      risk: 'High',
      category: 'Investment',
      icon: <Sparkles className="w-5 h-5" />,
      expectedReturn: '18–30% p.a.',
      minInvestment: '₹500 SIP',
    },
  ],
};

/* ─────────────────────────────────────────────
   Risk badge colours
───────────────────────────────────────────── */
const riskConfig: Record<RiskLevel, { label: string; bg: string; text: string; border: string; dot: string }> = {
  Low: {
    label: 'Low Risk',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/20',
    dot: 'bg-emerald-400',
  },
  Medium: {
    label: 'Medium Risk',
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    dot: 'bg-amber-400',
  },
  High: {
    label: 'High Risk',
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
    border: 'border-rose-500/20',
    dot: 'bg-rose-400',
  },
};

const categoryConfig = {
  Insurance: { bg: 'bg-violet-500/10', text: 'text-violet-300', border: 'border-violet-500/20' },
  Investment: { bg: 'bg-blue-500/10', text: 'text-blue-300', border: 'border-blue-500/20' },
};

/* ─────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────── */
function SelectInput({
  id,
  label,
  value,
  onChange,
  options,
  isDark,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  isDark: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 flex-1 min-w-[160px]">
      <label
        htmlFor={id}
        className={`text-xs font-semibold uppercase tracking-widest ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full appearance-none rounded-xl px-4 py-3 pr-10 text-sm font-medium border transition-all outline-none focus:ring-2 ${
            isDark
              ? 'bg-white/5 border-white/10 text-white focus:ring-violet-500/40 focus:border-violet-500/50'
              : 'bg-white border-gray-200 text-gray-800 focus:ring-violet-400/30 focus:border-violet-400'
          }`}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} className={isDark ? 'bg-[#121226]' : 'bg-white'}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
        />
      </div>
    </div>
  );
}

function RecommendationCard({
  rec,
  isDark,
  index,
}: {
  rec: Recommendation;
  isDark: boolean;
  index: number;
}) {
  const risk = riskConfig[rec.risk];
  const cat = categoryConfig[rec.category];

  return (
    <div
      className={`group relative rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
        isDark
          ? 'bg-[#0d0d1a] border-white/8 hover:border-white/20 hover:shadow-violet-500/10'
          : 'bg-white border-gray-100 hover:border-violet-200 hover:shadow-violet-100'
      }`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Subtle gradient on hover */}
      <div
        className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none ${
          rec.risk === 'Low'
            ? 'bg-gradient-to-br from-emerald-500/5 to-transparent'
            : rec.risk === 'Medium'
            ? 'bg-gradient-to-br from-amber-500/5 to-transparent'
            : 'bg-gradient-to-br from-rose-500/5 to-transparent'
        }`}
      />

      <div className="relative z-10 flex flex-col h-full gap-4">
        {/* Top row: icon + badges */}
        <div className="flex items-start justify-between gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${
              isDark
                ? 'bg-white/5 border-white/10 text-gray-300'
                : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}
          >
            {rec.icon}
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* Category badge */}
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${cat.bg} ${cat.text} ${cat.border}`}
            >
              {rec.category}
            </span>
            {/* Risk badge */}
            <span
              className={`flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-md border ${risk.bg} ${risk.text} ${risk.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${risk.dot}`} />
              {risk.label}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3
          className={`text-base font-bold leading-snug ${isDark ? 'text-white' : 'text-gray-900'}`}
        >
          {rec.title}
        </h3>

        {/* Explanation */}
        <p className={`text-sm leading-relaxed flex-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          {rec.explanation}
        </p>

        {/* Stats row */}
        <div
          className={`flex gap-4 pt-3 mt-auto border-t ${isDark ? 'border-white/5' : 'border-gray-100'}`}
        >
          {rec.expectedReturn && (
            <div>
              <p className={`text-[10px] uppercase tracking-wider font-semibold mb-0.5 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                Expected Return
              </p>
              <p className={`text-sm font-bold ${rec.risk === 'High' ? 'text-rose-400' : rec.risk === 'Medium' ? 'text-amber-400' : 'text-emerald-400'}`}>
                {rec.expectedReturn}
              </p>
            </div>
          )}
          {rec.minInvestment && (
            <div>
              <p className={`text-[10px] uppercase tracking-wider font-semibold mb-0.5 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                Min. Investment
              </p>
              <p className={`text-sm font-bold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {rec.minInvestment}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
export function InsuranceRecommender({ isDark }: { isDark: boolean }) {
  const [budget, setBudget] = useState<Budget>('5000');
  const [customBudget, setCustomBudget] = useState('');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('Medium');
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [loading, setLoading] = useState(false);

  const budgetOptions = [
    { value: '1000', label: '₹1,000 / month' },
    { value: '5000', label: '₹5,000 / month' },
    { value: '10000', label: '₹10,000 / month' },
    { value: 'custom', label: 'Custom Amount' },
  ];

  const riskOptions = [
    { value: 'Low', label: '🟢 Low — Capital Safety First' },
    { value: 'Medium', label: '🟡 Medium — Balanced Growth' },
    { value: 'High', label: '🔴 High — Aggressive Growth' },
  ];

  const handleGetRecommendations = () => {
    setLoading(true);
    setResults(null);
    // Simulate a brief AI "thinking" delay for better UX
    setTimeout(() => {
      setResults(recommendationData[riskLevel]);
      setLoading(false);
    }, 900);
  };

  const displayBudget =
    budget === 'custom'
      ? customBudget
        ? `₹${parseInt(customBudget).toLocaleString('en-IN')}`
        : '—'
      : `₹${parseInt(budget).toLocaleString('en-IN')}`;

  return (
    <div className="flex flex-col gap-8">
      {/* ── Header ── */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Insurance + Investment Recommender
            </h2>
            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              Personalised plans based on your budget and risk appetite
            </p>
          </div>
        </div>
      </div>

      {/* ── Input Panel ── */}
      <div
        className={`rounded-2xl border p-6 ${
          isDark ? 'bg-[#0d0d1a] border-white/8' : 'bg-white border-gray-100 shadow-sm'
        }`}
      >
        <div className="flex flex-wrap gap-4 items-end">
          {/* Budget selector */}
          <SelectInput
            id="budget-select"
            label="Monthly Budget"
            value={budget}
            onChange={(v) => setBudget(v as Budget)}
            options={budgetOptions}
            isDark={isDark}
          />

          {/* Custom budget input */}
          {budget === 'custom' && (
            <div className="flex flex-col gap-2 flex-1 min-w-[160px]">
              <label
                htmlFor="custom-budget"
                className={`text-xs font-semibold uppercase tracking-widest ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
              >
                Enter Amount (₹)
              </label>
              <input
                id="custom-budget"
                type="number"
                min={100}
                placeholder="e.g. 7500"
                value={customBudget}
                onChange={(e) => setCustomBudget(e.target.value)}
                className={`rounded-xl px-4 py-3 text-sm font-medium border transition-all outline-none focus:ring-2 ${
                  isDark
                    ? 'bg-white/5 border-white/10 text-white placeholder-gray-600 focus:ring-violet-500/40 focus:border-violet-500/50'
                    : 'bg-white border-gray-200 text-gray-800 placeholder-gray-300 focus:ring-violet-400/30 focus:border-violet-400'
                }`}
              />
            </div>
          )}

          {/* Risk selector */}
          <SelectInput
            id="risk-select"
            label="Risk Level"
            value={riskLevel}
            onChange={(v) => setRiskLevel(v as RiskLevel)}
            options={riskOptions}
            isDark={isDark}
          />

          {/* CTA Button */}
          <button
            id="get-recommendation-btn"
            onClick={handleGetRecommendations}
            disabled={loading || (budget === 'custom' && !customBudget)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Analysing…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Get Recommendation
              </>
            )}
          </button>
        </div>

        {/* Summary pill */}
        {(results || loading) && (
          <div
            className={`mt-4 flex flex-wrap items-center gap-2 text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}
          >
            <span>Showing plans for</span>
            <span
              className={`px-2 py-0.5 rounded-md font-semibold ${isDark ? 'bg-white/5 text-gray-300' : 'bg-gray-100 text-gray-700'}`}
            >
              {displayBudget}/mo
            </span>
            <span>budget with</span>
            <span
              className={`px-2 py-0.5 rounded-md font-semibold ${
                riskLevel === 'Low'
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : riskLevel === 'Medium'
                  ? 'bg-amber-500/10 text-amber-400'
                  : 'bg-rose-500/10 text-rose-400'
              }`}
            >
              {riskLevel} Risk
            </span>
          </div>
        )}
      </div>

      {/* ── Loading skeleton ── */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-5 h-64 animate-pulse ${
                isDark ? 'bg-[#0d0d1a] border-white/8' : 'bg-gray-50 border-gray-100'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl mb-4 ${isDark ? 'bg-white/5' : 'bg-gray-200'}`} />
              <div className={`h-4 w-3/4 rounded-lg mb-2 ${isDark ? 'bg-white/5' : 'bg-gray-200'}`} />
              <div className={`h-3 w-full rounded-lg mb-1 ${isDark ? 'bg-white/5' : 'bg-gray-100'}`} />
              <div className={`h-3 w-5/6 rounded-lg mb-1 ${isDark ? 'bg-white/5' : 'bg-gray-100'}`} />
              <div className={`h-3 w-4/6 rounded-lg ${isDark ? 'bg-white/5' : 'bg-gray-100'}`} />
            </div>
          ))}
        </div>
      )}

      {/* ── Results Grid ── */}
      {results && !loading && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {results.map((rec, i) => (
              <RecommendationCard key={rec.title} rec={rec} isDark={isDark} index={i} />
            ))}
          </div>

          {/* Disclaimer */}
          <p
            className={`text-xs text-center pb-2 ${isDark ? 'text-gray-700' : 'text-gray-300'}`}
          >
            ⚠️ These recommendations are for educational purposes only and do not constitute financial advice. Please consult a SEBI-registered advisor before investing.
          </p>
        </>
      )}

      {/* ── Empty state ── */}
      {!results && !loading && (
        <div
          className={`rounded-2xl border border-dashed p-12 flex flex-col items-center justify-center gap-4 text-center ${
            isDark ? 'border-white/10' : 'border-gray-200'
          }`}
        >
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}
          >
            <Sparkles className={`w-7 h-7 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
          </div>
          <div>
            <p className={`font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Your personalised plan will appear here
            </p>
            <p className={`text-sm mt-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
              Select your budget and risk level, then click "Get Recommendation"
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
