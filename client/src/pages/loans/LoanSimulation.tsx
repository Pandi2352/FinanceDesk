import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calculator,
  Plus,
  X,
  TrendingUp,
  IndianRupee,
  Calendar,
  Percent,
  BarChart3,
} from 'lucide-react';

type InterestType = 'MONTHLY_FLAT' | 'BULLET' | 'DAILY' | 'WEEKLY_COLLECTION' | 'ADVANCE';

const interestTypeLabels: Record<InterestType, string> = {
  MONTHLY_FLAT: 'Monthly Flat Interest',
  BULLET: 'Bullet Payment',
  DAILY: 'Daily Meter Interest',
  WEEKLY_COLLECTION: 'Weekly Collection',
  ADVANCE: 'Advance Deduction',
};

function fmt(v: number) {
  return `₹${v.toLocaleString('en-IN')}`;
}

interface ComparisonRow {
  rate: number;
  totalInterest: number;
  totalPayable: number;
  monthlyInterest?: number;
  weeklyPayment?: number;
  dailyPayment?: number;
  disbursed?: number;
}

interface ScheduleItem {
  label: string;
  amount: number;
  type: 'interest' | 'principal' | 'installment';
}

export default function LoanSimulation() {
  const [loanAmount, setLoanAmount] = useState('100000');
  const [interestType, setInterestType] = useState<InterestType>('MONTHLY_FLAT');
  const [durationMonths, setDurationMonths] = useState('6');
  const [durationDays, setDurationDays] = useState('30');
  const [durationWeeks, setDurationWeeks] = useState('20');
  const [rates, setRates] = useState<string[]>(['3', '4', '5', '6']);
  const [newRate, setNewRate] = useState('');
  const [selectedRate, setSelectedRate] = useState<number | null>(null);

  const addRate = () => {
    const r = parseFloat(newRate);
    if (r > 0 && !rates.includes(newRate)) {
      setRates((prev) => [...prev, newRate].sort((a, b) => parseFloat(a) - parseFloat(b)));
      setNewRate('');
    }
  };

  const removeRate = (rate: string) => {
    setRates((prev) => prev.filter((r) => r !== rate));
    if (selectedRate === parseFloat(rate)) setSelectedRate(null);
  };

  // Rate comparison calculation
  const comparison = useMemo((): ComparisonRow[] => {
    const amount = parseFloat(loanAmount) || 0;
    if (amount <= 0) return [];

    return rates.map((rateStr) => {
      const rate = parseFloat(rateStr) || 0;

      switch (interestType) {
        case 'MONTHLY_FLAT':
        case 'BULLET': {
          const months = parseInt(durationMonths) || 0;
          const monthlyInterest = amount * (rate / 100);
          const totalInterest = monthlyInterest * months;
          return {
            rate,
            monthlyInterest,
            totalInterest,
            totalPayable: amount + totalInterest,
            disbursed: amount,
          };
        }
        case 'DAILY': {
          const days = parseInt(durationDays) || 0;
          // For daily, rate = daily amount in ₹ (treated as rate multiplier here)
          const dailyAmount = amount * (rate / 100) / 30; // approximate daily from monthly rate
          const totalInterest = dailyAmount * days;
          return {
            rate,
            dailyPayment: dailyAmount,
            totalInterest,
            totalPayable: amount + totalInterest,
            disbursed: amount,
          };
        }
        case 'WEEKLY_COLLECTION': {
          const weeks = parseInt(durationWeeks) || 0;
          const totalInterest = amount * (rate / 100);
          const totalPayable = amount + totalInterest;
          const weeklyPayment = weeks > 0 ? totalPayable / weeks : 0;
          return {
            rate,
            weeklyPayment,
            totalInterest,
            totalPayable,
            disbursed: amount,
          };
        }
        case 'ADVANCE': {
          const advanceInterest = amount * (rate / 100);
          return {
            rate,
            totalInterest: advanceInterest,
            totalPayable: amount,
            disbursed: amount - advanceInterest,
          };
        }
        default:
          return { rate, totalInterest: 0, totalPayable: amount };
      }
    });
  }, [loanAmount, interestType, durationMonths, durationDays, durationWeeks, rates]);

  // Payment schedule for selected rate
  const schedule = useMemo((): ScheduleItem[] => {
    if (selectedRate === null) return [];
    const amount = parseFloat(loanAmount) || 0;
    if (amount <= 0) return [];

    const items: ScheduleItem[] = [];

    switch (interestType) {
      case 'MONTHLY_FLAT': {
        const months = parseInt(durationMonths) || 0;
        const monthlyInterest = amount * (selectedRate / 100);
        for (let i = 1; i <= months; i++) {
          items.push({ label: `Month ${i}`, amount: monthlyInterest, type: 'interest' });
        }
        items.push({ label: 'Final — Principal', amount: amount, type: 'principal' });
        break;
      }
      case 'BULLET': {
        const months = parseInt(durationMonths) || 0;
        const monthlyInterest = amount * (selectedRate / 100);
        for (let i = 1; i <= months; i++) {
          items.push({ label: `Month ${i} — Interest`, amount: monthlyInterest, type: 'interest' });
        }
        items.push({ label: 'End — Principal + Interest', amount: amount + monthlyInterest * months, type: 'principal' });
        break;
      }
      case 'WEEKLY_COLLECTION': {
        const weeks = parseInt(durationWeeks) || 0;
        const totalInterest = amount * (selectedRate / 100);
        const totalPayable = amount + totalInterest;
        const weeklyPayment = weeks > 0 ? totalPayable / weeks : 0;
        for (let i = 1; i <= weeks; i++) {
          items.push({ label: `Week ${i}`, amount: weeklyPayment, type: 'installment' });
        }
        break;
      }
      case 'DAILY': {
        const days = parseInt(durationDays) || 0;
        const dailyAmount = amount * (selectedRate / 100) / 30;
        items.push({ label: `Daily Payment (${days} days)`, amount: dailyAmount, type: 'interest' });
        items.push({ label: 'Final — Principal', amount: amount, type: 'principal' });
        break;
      }
      case 'ADVANCE': {
        const advanceInterest = amount * (selectedRate / 100);
        items.push({ label: 'Advance Deduction', amount: advanceInterest, type: 'interest' });
        items.push({ label: 'Borrower Receives', amount: amount - advanceInterest, type: 'principal' });
        items.push({ label: 'Borrower Repays', amount: amount, type: 'principal' });
        break;
      }
    }

    return items;
  }, [selectedRate, loanAmount, interestType, durationMonths, durationDays, durationWeeks]);

  // Find best rate (lowest interest)
  const bestRate = comparison.length > 0
    ? comparison.reduce((best, curr) => (curr.totalInterest < best.totalInterest ? curr : best))
    : null;

  const inputClass =
    'w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/loans" className="p-2 border border-border rounded-lg hover:bg-surface transition-colors">
          <ArrowLeft className="w-5 h-5 text-muted" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-heading">Loan Simulation</h1>
          <p className="text-sm text-subtle mt-1">Compare rates and preview payment schedules before creating a loan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Inputs */}
        <div className="space-y-6">
          {/* Loan Parameters */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-5">
            <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-primary-600" /> Parameters
            </h3>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">Loan Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">₹</span>
                <input
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className={`${inputClass} pl-8`}
                  placeholder="1,00,000"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">Interest Type</label>
              <select
                value={interestType}
                onChange={(e) => { setInterestType(e.target.value as InterestType); setSelectedRate(null); }}
                className={inputClass}
              >
                {Object.entries(interestTypeLabels).filter(([k]) => k !== 'CUSTOM').map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            {(interestType === 'MONTHLY_FLAT' || interestType === 'BULLET') && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Duration (Months)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(e.target.value)}
                  className={inputClass}
                  placeholder="6"
                />
              </div>
            )}

            {interestType === 'DAILY' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Duration (Days)</label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className={inputClass}
                  placeholder="30"
                />
              </div>
            )}

            {interestType === 'WEEKLY_COLLECTION' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Duration (Weeks)</label>
                <input
                  type="number"
                  min="1"
                  max="52"
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(e.target.value)}
                  className={inputClass}
                  placeholder="20"
                />
              </div>
            )}

            {interestType === 'ADVANCE' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Duration (Months)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(e.target.value)}
                  className={inputClass}
                  placeholder="6"
                />
              </div>
            )}
          </div>

          {/* Rate Input */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
              <Percent className="w-4 h-4 text-primary-600" /> Compare Rates
            </h3>

            <div className="flex flex-wrap gap-2">
              {rates.map((rate) => (
                <div
                  key={rate}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium cursor-pointer transition-all ${
                    selectedRate === parseFloat(rate)
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600'
                      : 'border-border text-heading hover:border-primary-500/30'
                  }`}
                  onClick={() => setSelectedRate(parseFloat(rate))}
                >
                  {rate}%
                  <button
                    onClick={(e) => { e.stopPropagation(); removeRate(rate); }}
                    className="text-muted hover:text-danger-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addRate())}
                className="flex-1 px-3 py-2 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                placeholder="Add rate %"
              />
              <button
                onClick={addRate}
                className="px-3 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            <p className="text-xs text-muted">Click a rate to view its payment schedule</p>
          </div>
        </div>

        {/* Right — Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Rate Comparison Table */}
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary-600" /> Rate Comparison
              </h3>
              {bestRate && (
                <span className="text-xs font-medium text-success-600 bg-success-500/10 px-2 py-1 rounded">
                  Best: {bestRate.rate}% — saves {fmt(comparison[comparison.length - 1]?.totalInterest - bestRate.totalInterest)}
                </span>
              )}
            </div>

            {comparison.length === 0 ? (
              <div className="px-6 py-10 text-center text-subtle text-sm">
                Enter loan parameters and add rates to see comparison.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface/50">
                      <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">Rate</th>
                      {comparison[0]?.monthlyInterest !== undefined && (
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-right">Monthly</th>
                      )}
                      {comparison[0]?.weeklyPayment !== undefined && (
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-right">Weekly</th>
                      )}
                      {comparison[0]?.disbursed !== undefined && interestType === 'ADVANCE' && (
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-right">Disbursed</th>
                      )}
                      <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-right">Total Interest</th>
                      <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-right">Total Payable</th>
                      <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-center">Schedule</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {comparison.map((row) => {
                      const isBest = bestRate && row.rate === bestRate.rate;
                      const isSelected = selectedRate === row.rate;
                      return (
                        <tr
                          key={row.rate}
                          className={`transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-primary-500/5'
                              : isBest
                                ? 'bg-success-500/[0.03] hover:bg-success-500/[0.06]'
                                : 'hover:bg-surface/30'
                          }`}
                          onClick={() => setSelectedRate(row.rate)}
                        >
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-bold ${isBest ? 'text-success-600' : 'text-heading'}`}>
                                {row.rate}%
                              </span>
                              {isBest && (
                                <span className="text-[10px] font-semibold text-success-600 bg-success-500/10 px-1.5 py-0.5 rounded uppercase">
                                  Best
                                </span>
                              )}
                            </div>
                          </td>
                          {row.monthlyInterest !== undefined && (
                            <td className="px-6 py-3.5 text-right text-sm font-medium text-primary-600">
                              {fmt(row.monthlyInterest)}
                            </td>
                          )}
                          {row.weeklyPayment !== undefined && (
                            <td className="px-6 py-3.5 text-right text-sm font-medium text-primary-600">
                              {fmt(row.weeklyPayment)}
                            </td>
                          )}
                          {row.disbursed !== undefined && interestType === 'ADVANCE' && (
                            <td className="px-6 py-3.5 text-right text-sm font-medium text-heading">
                              {fmt(row.disbursed)}
                            </td>
                          )}
                          <td className="px-6 py-3.5 text-right text-sm font-semibold text-accent-600">
                            {fmt(row.totalInterest)}
                          </td>
                          <td className="px-6 py-3.5 text-right text-sm font-bold text-heading">
                            {fmt(row.totalPayable)}
                          </td>
                          <td className="px-6 py-3.5 text-center">
                            <button
                              className={`text-xs font-medium px-2 py-1 rounded transition-colors ${
                                isSelected
                                  ? 'bg-primary-600 text-white'
                                  : 'text-primary-600 hover:bg-primary-500/10'
                              }`}
                            >
                              {isSelected ? 'Viewing' : 'View'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Visual Comparison Bar */}
          {comparison.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-sm font-semibold text-heading mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary-600" /> Interest Comparison
              </h3>
              <div className="space-y-3">
                {comparison.map((row) => {
                  const maxInterest = Math.max(...comparison.map((c) => c.totalInterest));
                  const widthPercent = maxInterest > 0 ? (row.totalInterest / maxInterest) * 100 : 0;
                  const isBest = bestRate && row.rate === bestRate.rate;
                  const isSelected = selectedRate === row.rate;
                  return (
                    <div
                      key={row.rate}
                      className={`flex items-center gap-4 p-2 rounded-lg cursor-pointer transition-all ${
                        isSelected ? 'bg-primary-500/5 ring-1 ring-primary-500/20' : 'hover:bg-surface/50'
                      }`}
                      onClick={() => setSelectedRate(row.rate)}
                    >
                      <div className="w-12 text-right">
                        <span className={`text-sm font-bold ${isBest ? 'text-success-600' : 'text-heading'}`}>
                          {row.rate}%
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="w-full bg-surface rounded-full h-3 border border-border">
                          <div
                            className={`h-3 rounded-full transition-all ${
                              isBest ? 'bg-success-500' : isSelected ? 'bg-primary-600' : 'bg-primary-400'
                            }`}
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                      </div>
                      <div className="w-28 text-right">
                        <span className="text-sm font-semibold text-heading">{fmt(row.totalInterest)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Payment Schedule */}
          {selectedRate !== null && schedule.length > 0 && (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-border bg-primary-600 flex items-center gap-3">
                <Calendar className="w-5 h-5 text-white" />
                <h3 className="text-sm font-semibold text-white">
                  Payment Schedule — {selectedRate}% {interestTypeLabels[interestType]}
                </h3>
              </div>
              <div className="divide-y divide-border">
                {schedule.map((item, i) => (
                  <div
                    key={i}
                    className={`px-6 py-3.5 flex items-center justify-between ${
                      item.type === 'principal' ? 'bg-surface/30' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        item.type === 'interest'
                          ? 'bg-blue-500'
                          : item.type === 'installment'
                            ? 'bg-purple-500'
                            : 'bg-accent-500'
                      }`} />
                      <span className="text-sm font-medium text-heading">{item.label}</span>
                    </div>
                    <span className={`text-sm font-bold ${
                      item.type === 'interest'
                        ? 'text-blue-600'
                        : item.type === 'installment'
                          ? 'text-purple-600'
                          : 'text-accent-600'
                    }`}>
                      {fmt(Math.round(item.amount))}
                    </span>
                  </div>
                ))}

                {/* Total */}
                <div className="px-6 py-4 bg-surface/50 flex items-center justify-between">
                  <span className="text-sm font-bold text-heading flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-primary-600" /> Total Payable
                  </span>
                  <span className="text-lg font-bold text-primary-600">
                    {fmt(comparison.find((c) => c.rate === selectedRate)?.totalPayable || 0)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Empty state when no rate selected */}
          {selectedRate === null && comparison.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-10 text-center">
              <div className="w-14 h-14 rounded-full bg-surface mx-auto flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-muted" />
              </div>
              <p className="text-sm font-medium text-heading mb-1">Select a rate to view payment schedule</p>
              <p className="text-xs text-muted">Click any rate in the comparison table or the rate pills above</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
