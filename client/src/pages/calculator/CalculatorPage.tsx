import { useState, useMemo } from 'react';
import {
  Calculator, IndianRupee, Percent, Calendar, TrendingUp, Plus, X,
  BarChart3, Clock, Banknote, ArrowRight, Printer, ChevronDown, ChevronUp,
} from 'lucide-react';

function fmt(v: number) { return `₹${v.toLocaleString('en-IN')}`; }
function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

type InterestType = 'monthly' | 'daily_meter' | 'weekly' | 'flat' | 'advance';
type CollectionType = 'daily' | 'weekly' | 'monthly' | 'end_payment';

const INTEREST_TYPES: { value: InterestType; label: string; desc: string; rateLabel: string; ratePlaceholder: string; ratePrefix: string }[] = [
  { value: 'monthly', label: 'Monthly Interest', desc: 'Fixed % per month on principal', rateLabel: 'Monthly Rate (%)', ratePlaceholder: '5', ratePrefix: '%' },
  { value: 'daily_meter', label: 'Meter Interest (Daily)', desc: '₹ per ₹10,000 per day', rateLabel: 'Rate (₹ per ₹10K/day)', ratePlaceholder: '100', ratePrefix: '₹' },
  { value: 'weekly', label: 'Weekly Interest', desc: 'Fixed % per week on principal', rateLabel: 'Weekly Rate (%)', ratePlaceholder: '2', ratePrefix: '%' },
  { value: 'flat', label: 'Flat Interest', desc: 'One-time % on full principal', rateLabel: 'Flat Rate (%)', ratePlaceholder: '20', ratePrefix: '%' },
  { value: 'advance', label: 'Advance Interest', desc: 'Deducted before giving cash', rateLabel: 'Advance Rate (%)', ratePlaceholder: '10', ratePrefix: '%' },
];

const QUICK_RATES: Record<InterestType, number[]> = {
  monthly: [3, 4, 5, 6, 8, 10],
  daily_meter: [50, 100, 150, 200],
  weekly: [1, 2, 3, 5],
  flat: [10, 15, 20, 25],
  advance: [5, 8, 10, 15, 20],
};

const COLLECTION_TYPES: { value: CollectionType; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'end_payment', label: 'End Payment' },
];

interface ScheduleEntry {
  period: number;
  date: string;
  amount: number;
  type: 'interest' | 'principal' | 'installment';
  cumulative: number;
}

interface CalcResult {
  totalInterest: number;
  totalPayable: number;
  disbursedAmount: number;
  dailyPayment: number;
  weeklyPayment: number;
  monthlyPayment: number;
  profit: number;
  endDate: string;
  schedule: ScheduleEntry[];
}

export default function CalculatorPage() {
  // Inputs
  const [loanAmount, setLoanAmount] = useState('100000');
  const [interestType, setInterestType] = useState<InterestType>('monthly');
  const [interestRate, setInterestRate] = useState('5');
  const [duration, setDuration] = useState('6');
  const [durationType, setDurationType] = useState<'days' | 'weeks' | 'months'>('months');
  const [advanceDeduction, setAdvanceDeduction] = useState('');
  const [collectionType, setCollectionType] = useState<CollectionType>('monthly');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  // Compare mode
  const [compareRates, setCompareRates] = useState<string[]>(['3', '5', '8']);
  const [newCompareRate, setNewCompareRate] = useState('');
  const [showSchedule, setShowSchedule] = useState(false);

  const currentTypeConfig = INTEREST_TYPES.find(t => t.value === interestType)!;

  // ─── Single Calculation ───
  const result = useMemo((): CalcResult | null => {
    const amount = parseFloat(loanAmount) || 0;
    const rate = parseFloat(interestRate) || 0;
    const dur = parseInt(duration) || 0;
    const advance = parseFloat(advanceDeduction) || 0;
    if (amount <= 0 || rate <= 0 || dur <= 0) return null;

    const daysTotal = durationType === 'days' ? dur : durationType === 'weeks' ? dur * 7 : dur * 30;
    const weeksTotal = durationType === 'weeks' ? dur : durationType === 'days' ? Math.ceil(dur / 7) : dur * 4;
    const monthsTotal = durationType === 'months' ? dur : durationType === 'weeks' ? Math.ceil(dur / 4) : Math.ceil(dur / 30);

    let totalInterest = 0;
    let disbursedAmount = amount;
    const schedule: ScheduleEntry[] = [];

    switch (interestType) {
      case 'monthly': {
        const mi = amount * (rate / 100);
        totalInterest = mi * monthsTotal;
        let cumulative = 0;
        for (let i = 1; i <= monthsTotal; i++) {
          cumulative += mi;
          schedule.push({ period: i, date: addDays(startDate, i * 30), amount: mi, type: 'interest', cumulative });
        }
        cumulative += amount;
        schedule.push({ period: monthsTotal + 1, date: addDays(startDate, monthsTotal * 30), amount: amount, type: 'principal', cumulative });
        break;
      }
      case 'daily_meter': {
        const daily = (amount / 10000) * rate;
        totalInterest = daily * daysTotal;
        const totalPayable = amount + totalInterest;
        const dailyPayment = totalPayable / daysTotal;
        let cumulative = 0;
        // Show first 10 + last 2 for brevity
        for (let i = 1; i <= daysTotal; i++) {
          cumulative += dailyPayment;
          schedule.push({ period: i, date: addDays(startDate, i), amount: dailyPayment, type: 'installment', cumulative });
        }
        break;
      }
      case 'weekly': {
        const wi = amount * (rate / 100);
        totalInterest = wi * weeksTotal;
        const totalPayable = amount + totalInterest;
        const wp = totalPayable / weeksTotal;
        let cumulative = 0;
        for (let i = 1; i <= weeksTotal; i++) {
          cumulative += wp;
          schedule.push({ period: i, date: addDays(startDate, i * 7), amount: wp, type: 'installment', cumulative });
        }
        break;
      }
      case 'flat': {
        totalInterest = amount * (rate / 100);
        break;
      }
      case 'advance': {
        totalInterest = amount * (rate / 100);
        disbursedAmount = amount - totalInterest;
        break;
      }
    }

    if (advance > 0 && interestType !== 'advance') {
      disbursedAmount = amount - advance;
    }

    const totalPayable = interestType === 'advance' ? amount : amount + totalInterest;

    return {
      totalInterest,
      totalPayable,
      disbursedAmount,
      dailyPayment: daysTotal > 0 ? totalPayable / daysTotal : 0,
      weeklyPayment: weeksTotal > 0 ? totalPayable / weeksTotal : 0,
      monthlyPayment: monthsTotal > 0 ? totalPayable / monthsTotal : 0,
      profit: totalInterest,
      endDate: addDays(startDate, daysTotal),
      schedule,
    };
  }, [loanAmount, interestType, interestRate, duration, durationType, advanceDeduction, collectionType, startDate]);

  // ─── Rate Comparison ───
  const comparison = useMemo(() => {
    const amount = parseFloat(loanAmount) || 0;
    const dur = parseInt(duration) || 0;
    if (amount <= 0 || dur <= 0) return [];

    const daysTotal = durationType === 'days' ? dur : durationType === 'weeks' ? dur * 7 : dur * 30;
    const weeksTotal = durationType === 'weeks' ? dur : durationType === 'days' ? Math.ceil(dur / 7) : dur * 4;
    const monthsTotal = durationType === 'months' ? dur : durationType === 'weeks' ? Math.ceil(dur / 4) : Math.ceil(dur / 30);

    return compareRates.map(rStr => {
      const rate = parseFloat(rStr) || 0;
      let interest = 0;
      switch (interestType) {
        case 'monthly': interest = amount * (rate / 100) * monthsTotal; break;
        case 'daily_meter': interest = (amount / 10000) * rate * daysTotal; break;
        case 'weekly': interest = amount * (rate / 100) * weeksTotal; break;
        case 'flat': interest = amount * (rate / 100); break;
        case 'advance': interest = amount * (rate / 100); break;
      }
      const totalPayable = interestType === 'advance' ? amount : amount + interest;
      const disbursed = interestType === 'advance' ? amount - interest : amount;
      return { rate, interest, totalPayable, disbursed, profit: interest };
    }).sort((a, b) => a.rate - b.rate);
  }, [loanAmount, interestType, duration, durationType, compareRates]);

  const addCompareRate = () => {
    const r = newCompareRate.trim();
    if (r && parseFloat(r) > 0 && !compareRates.includes(r)) {
      setCompareRates(prev => [...prev, r]);
      setNewCompareRate('');
    }
  };

  const inputClass = 'w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors';

  // Collection payment display
  const collectionAmount = result ? (
    collectionType === 'daily' ? result.dailyPayment :
    collectionType === 'weekly' ? result.weeklyPayment :
    collectionType === 'monthly' ? result.monthlyPayment :
    result.totalPayable
  ) : 0;

  const collectionLabel = collectionType === 'daily' ? '/day' : collectionType === 'weekly' ? '/week' : collectionType === 'monthly' ? '/month' : ' (lump sum)';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">Interest Calculator</h1>
          <p className="text-sm text-subtle mt-1">Calculate interest, compare rates, and generate payment schedules.</p>
        </div>
        <button onClick={() => window.print()} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2 cursor-pointer">
          <Printer className="w-4 h-4 text-muted" /> Print
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ─── Left: Inputs ─── */}
        <div className="space-y-6">
          {/* Loan Amount */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-5">
            <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
              <Calculator className="w-4 h-4 text-primary-600" /> Loan Details
            </h3>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">Loan Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">₹</span>
                <input type="number" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} className={`${inputClass} pl-8 text-lg font-bold`} placeholder="1,00,000" />
              </div>
            </div>

            {/* Interest Type */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">Interest Type</label>
              <div className="space-y-2">
                {INTEREST_TYPES.map(t => (
                  <button key={t.value} type="button" onClick={() => { setInterestType(t.value); setInterestRate(''); }}
                    className={`w-full p-3 rounded-lg border-2 text-left transition-all cursor-pointer ${interestType === t.value ? 'border-primary-500 bg-primary-500/5' : 'border-border hover:border-primary-500/30'}`}>
                    <p className={`text-sm font-semibold ${interestType === t.value ? 'text-primary-600' : 'text-heading'}`}>{t.label}</p>
                    <p className="text-[11px] text-muted">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Rate & Duration */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-5">
            <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
              <Percent className="w-4 h-4 text-primary-600" /> Rate & Duration
            </h3>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">{currentTypeConfig.rateLabel}</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">{currentTypeConfig.ratePrefix}</span>
                <input type="number" step="0.5" value={interestRate} onChange={e => setInterestRate(e.target.value)} className={`${inputClass} pl-8`} placeholder={currentTypeConfig.ratePlaceholder} />
              </div>
              {/* Quick rate buttons */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_RATES[interestType].map(r => (
                  <button key={r} type="button" onClick={() => setInterestRate(String(r))}
                    className={`px-2.5 py-1 rounded text-xs font-medium border transition-all cursor-pointer ${
                      interestRate === String(r) ? 'border-primary-500 bg-primary-500/10 text-primary-600' : 'border-border text-muted hover:text-heading'
                    }`}>
                    {currentTypeConfig.ratePrefix === '₹' ? `₹${r}` : `${r}%`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Duration</label>
                <input type="number" min="1" value={duration} onChange={e => setDuration(e.target.value)} className={inputClass} placeholder="6" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Type</label>
                <select value={durationType} onChange={e => setDurationType(e.target.value as 'days' | 'weeks' | 'months')} className={inputClass}>
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">Collection Type</label>
              <div className="grid grid-cols-2 gap-2">
                {COLLECTION_TYPES.map(ct => (
                  <button key={ct.value} type="button" onClick={() => setCollectionType(ct.value)}
                    className={`px-3 py-2 rounded-lg border-2 text-xs font-medium transition-all cursor-pointer ${collectionType === ct.value ? 'border-primary-500 bg-primary-500/5 text-primary-600' : 'border-border text-subtle hover:border-primary-500/30'}`}>
                    {ct.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Start Date</label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inputClass} />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Advance Deduction</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">₹</span>
                  <input type="number" value={advanceDeduction} onChange={e => setAdvanceDeduction(e.target.value)} className={`${inputClass} pl-8`} placeholder="0" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Right: Results ─── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Result Cards */}
          {result ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'Total Interest', value: fmt(Math.round(result.totalInterest)), icon: Percent, color: 'bg-accent-500/10 text-accent-600', border: 'border-accent-500/20' },
                  { label: 'Total Payable', value: fmt(Math.round(result.totalPayable)), icon: Banknote, color: 'bg-blue-500/10 text-blue-600', border: 'border-blue-500/20' },
                  { label: 'Cash Given', value: fmt(Math.round(result.disbursedAmount)), icon: IndianRupee, color: 'bg-success-500/10 text-success-600', border: 'border-success-500/20' },
                  { label: `Collection${collectionLabel}`, value: fmt(Math.round(collectionAmount)), icon: Calendar, color: 'bg-purple-500/10 text-purple-600', border: 'border-purple-500/20' },
                  { label: 'Profit', value: fmt(Math.round(result.profit)), icon: TrendingUp, color: 'bg-primary-500/10 text-primary-600', border: 'border-primary-500/20' },
                  { label: 'End Date', value: result.endDate, icon: Clock, color: 'bg-surface text-heading', border: 'border-border' },
                ].map(card => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className={`${card.color.split(' ')[0]} border ${card.border} rounded-xl p-4`}>
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className={`w-4 h-4 ${card.color.split(' ')[1]}`} />
                        <span className="text-xs font-medium text-muted">{card.label}</span>
                      </div>
                      <p className={`text-lg font-bold ${card.color.split(' ')[1]}`}>{card.value}</p>
                    </div>
                  );
                })}
              </div>

              {/* Meter interest helper */}
              {interestType === 'daily_meter' && result && (
                <div className="bg-accent-500/5 border border-accent-500/20 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted">Daily Interest Breakdown</p>
                    <p className="text-sm text-heading mt-0.5">
                      ({loanAmount} / 10,000) × {interestRate} = <span className="font-bold text-accent-600">{fmt((parseFloat(loanAmount) / 10000) * parseFloat(interestRate))}/day</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted">For {duration} {durationType}</p>
                    <p className="text-lg font-bold text-accent-600">{fmt(Math.round(result.totalInterest))}</p>
                  </div>
                </div>
              )}

              {/* Payment Schedule */}
              {result.schedule.length > 0 && (
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <button onClick={() => setShowSchedule(!showSchedule)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-surface/30 transition-colors cursor-pointer">
                    <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary-600" /> Payment Schedule ({result.schedule.length} entries)
                    </h3>
                    {showSchedule ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
                  </button>

                  {showSchedule && (
                    <div className="border-t border-border">
                      <div className="overflow-x-auto max-h-80 overflow-y-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="sticky top-0">
                            <tr className="border-b border-border bg-surface">
                              <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">#</th>
                              <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Date</th>
                              <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-center">Type</th>
                              <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-right">Amount</th>
                              <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-right">Cumulative</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {result.schedule.slice(0, 50).map(entry => (
                              <tr key={entry.period} className={`transition-colors ${entry.type === 'principal' ? 'bg-accent-500/[0.03]' : 'hover:bg-surface/30'}`}>
                                <td className="px-6 py-2.5 text-sm font-medium text-heading">{entry.period}</td>
                                <td className="px-6 py-2.5 text-sm text-subtle">{new Date(entry.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</td>
                                <td className="px-6 py-2.5 text-center">
                                  <span className={`px-2 py-0.5 text-[10px] font-semibold rounded uppercase ${
                                    entry.type === 'interest' ? 'bg-blue-500/10 text-blue-600' :
                                    entry.type === 'principal' ? 'bg-accent-500/10 text-accent-600' :
                                    'bg-purple-500/10 text-purple-600'
                                  }`}>{entry.type}</span>
                                </td>
                                <td className="px-6 py-2.5 text-right text-sm font-semibold text-heading">{fmt(Math.round(entry.amount))}</td>
                                <td className="px-6 py-2.5 text-right text-xs text-muted">{fmt(Math.round(entry.cumulative))}</td>
                              </tr>
                            ))}
                            {result.schedule.length > 50 && (
                              <tr><td colSpan={5} className="px-6 py-3 text-center text-xs text-muted">Showing first 50 of {result.schedule.length} entries</td></tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="bg-card border border-border rounded-xl p-16 text-center">
              <div className="w-16 h-16 rounded-full bg-surface border border-border mx-auto flex items-center justify-center mb-4">
                <Calculator className="w-7 h-7 text-muted" />
              </div>
              <p className="text-sm font-medium text-heading">Enter loan details to see calculations</p>
              <p className="text-xs text-muted mt-1">Results update live as you type</p>
            </div>
          )}

          {/* ─── Rate Comparison ─── */}
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary-600" /> Rate Comparison
              </h3>
            </div>
            <div className="p-6">
              {/* Rate pills */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {compareRates.map(r => (
                  <div key={r} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm font-medium text-heading">
                    {currentTypeConfig.ratePrefix === '₹' ? `₹${r}` : `${r}%`}
                    <button onClick={() => setCompareRates(prev => prev.filter(x => x !== r))} className="text-muted hover:text-danger-600 cursor-pointer"><X className="w-3 h-3" /></button>
                  </div>
                ))}
                <div className="flex items-center gap-1">
                  <input type="number" step="0.5" value={newCompareRate} onChange={e => setNewCompareRate(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCompareRate())}
                    className="w-20 px-2 py-1.5 bg-surface border border-border rounded-lg text-sm text-heading focus:outline-none focus:ring-2 focus:ring-primary-500/20" placeholder="Add" />
                  <button onClick={addCompareRate} className="p-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                </div>
              </div>

              {comparison.length > 0 ? (
                <>
                  {/* Visual bars */}
                  <div className="space-y-2 mb-6">
                    {comparison.map(row => {
                      const maxInterest = Math.max(...comparison.map(c => c.interest));
                      const widthPct = maxInterest > 0 ? (row.interest / maxInterest) * 100 : 0;
                      const isBest = row.interest === Math.min(...comparison.map(c => c.interest));
                      return (
                        <div key={row.rate} className="flex items-center gap-3">
                          <div className="w-14 text-right">
                            <span className={`text-sm font-bold ${isBest ? 'text-success-600' : 'text-heading'}`}>
                              {currentTypeConfig.ratePrefix === '₹' ? `₹${row.rate}` : `${row.rate}%`}
                            </span>
                          </div>
                          <div className="flex-1 bg-surface rounded-full h-4 border border-border overflow-hidden">
                            <div className={`h-4 rounded-full transition-all ${isBest ? 'bg-success-500' : 'bg-primary-500'}`} style={{ width: `${widthPct}%` }} />
                          </div>
                          <div className="w-24 text-right">
                            <span className="text-xs font-semibold text-heading">{fmt(Math.round(row.interest))}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Comparison table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-border bg-surface/50">
                          <th className="px-4 py-3 text-xs font-semibold text-muted uppercase">Rate</th>
                          <th className="px-4 py-3 text-xs font-semibold text-muted uppercase text-right">Interest</th>
                          <th className="px-4 py-3 text-xs font-semibold text-muted uppercase text-right">Total Payable</th>
                          {interestType === 'advance' && <th className="px-4 py-3 text-xs font-semibold text-muted uppercase text-right">Cash Given</th>}
                          <th className="px-4 py-3 text-xs font-semibold text-muted uppercase text-right">Profit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {comparison.map(row => {
                          const isBest = row.interest === Math.min(...comparison.map(c => c.interest));
                          return (
                            <tr key={row.rate} className={`${isBest ? 'bg-success-500/[0.03]' : 'hover:bg-surface/30'} transition-colors`}>
                              <td className="px-4 py-3">
                                <span className={`text-sm font-bold ${isBest ? 'text-success-600' : 'text-heading'}`}>
                                  {currentTypeConfig.ratePrefix === '₹' ? `₹${row.rate}` : `${row.rate}%`}
                                </span>
                                {isBest && <span className="ml-2 text-[10px] font-semibold text-success-600 bg-success-500/10 px-1.5 py-0.5 rounded uppercase">Best</span>}
                              </td>
                              <td className="px-4 py-3 text-right text-sm font-semibold text-accent-600">{fmt(Math.round(row.interest))}</td>
                              <td className="px-4 py-3 text-right text-sm font-bold text-heading">{fmt(Math.round(row.totalPayable))}</td>
                              {interestType === 'advance' && <td className="px-4 py-3 text-right text-sm font-medium text-heading">{fmt(Math.round(row.disbursed))}</td>}
                              <td className="px-4 py-3 text-right text-sm font-bold text-success-600">{fmt(Math.round(row.profit))}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted text-center py-4">Add rates above to compare</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
