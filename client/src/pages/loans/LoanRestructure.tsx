import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Save, Clock, Percent, IndianRupee,
  ArrowRight, PauseCircle, AlertTriangle, RefreshCw, TrendingDown, Loader2,
} from 'lucide-react';
import { Badge } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

function fmt(v: number) { return `₹${(v || 0).toLocaleString('en-IN')}`; }
function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

type RestructureType = 'extend_duration' | 'reduce_installment' | 'change_interest' | 'pause_loan';

const RESTRUCTURE_OPTIONS: { value: RestructureType; label: string; desc: string; icon: React.ElementType; color: string }[] = [
  { value: 'extend_duration', label: 'Extend Duration', desc: 'Give more time to repay without changing the amount', icon: Clock, color: 'text-blue-600 bg-blue-500/10' },
  { value: 'reduce_installment', label: 'Reduce Installment', desc: 'Lower daily/weekly/monthly amount by extending period', icon: TrendingDown, color: 'text-purple-600 bg-purple-500/10' },
  { value: 'change_interest', label: 'Change Interest Rate', desc: 'Modify the interest rate and recalculate payable', icon: Percent, color: 'text-accent-600 bg-accent-500/10' },
  { value: 'pause_loan', label: 'Pause Loan', desc: 'Temporarily freeze collection for a period', icon: PauseCircle, color: 'text-danger-600 bg-danger-500/10' },
];

export default function LoanRestructure() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const [loan, setLoan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [restructureType, setRestructureType] = useState<RestructureType>('extend_duration');
  const [newDuration, setNewDuration] = useState('');
  const [newInstallment, setNewInstallment] = useState('');
  const [newRate, setNewRate] = useState('');
  const [pauseDays, setPauseDays] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!id) return;
    async function fetch() {
      try {
        const res = await apiClient.get(API.LOANS.BY_ID(id!));
        setLoan(res.data);
      } catch { toast.error('Failed to load loan'); navigate('/loans'); }
      finally { setLoading(false); }
    }
    fetch();
  }, [id]);

  if (loading || !loan) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="w-10 h-10 animate-spin text-primary-600 mb-4" />
      <p className="text-muted font-medium">Loading loan...</p>
    </div>
  );

  const remainingDays = Math.max(0, Math.ceil((new Date(loan.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  const preview = (() => {
    const balance = loan.balance;
    switch (restructureType) {
      case 'extend_duration': {
        const extraDays = parseInt(newDuration) || 0;
        if (extraDays <= 0) return null;
        const totalDays = remainingDays + extraDays;
        const newDaily = balance / totalDays;
        return {
          changes: [
            { field: 'Remaining Duration', old: `${remainingDays} days`, new: `${totalDays} days`, diff: `+${extraDays} days` },
            { field: 'Daily Payment', old: fmt(loan.dailyAmount), new: fmt(Math.round(newDaily)), diff: fmt(Math.round(loan.dailyAmount - newDaily)) + ' less' },
            { field: 'End Date', old: loan.endDate, new: addDays(loan.endDate, extraDays), diff: '' },
            { field: 'Balance', old: fmt(balance), new: fmt(balance), diff: 'No change' },
          ],
        };
      }
      case 'reduce_installment': {
        const newAmt = parseFloat(newInstallment) || 0;
        if (newAmt <= 0 || newAmt >= (loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount)) return null;
        const newTotalDays = Math.ceil(balance / newAmt);
        return {
          changes: [
            { field: 'Daily Payment', old: fmt(loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount), new: fmt(newAmt), diff: 'Reduced' },
            { field: 'Remaining Days', old: `${remainingDays} days`, new: `${newTotalDays} days`, diff: `+${newTotalDays - remainingDays} days` },
            { field: 'End Date', old: loan.endDate, new: addDays(new Date().toISOString().split('T')[0], newTotalDays), diff: '' },
          ],
        };
      }
      case 'change_interest': {
        const rate = parseFloat(newRate) || 0;
        if (rate <= 0) return null;
        const oldDaily = (loan.loanAmount / 10000) * loan.interestRate;
        const newDaily = (loan.loanAmount / 10000) * rate;
        const diff = (newDaily - oldDaily) * remainingDays;
        const newBalance = Math.max(0, balance + diff);
        return {
          changes: [
            { field: 'Interest Rate', old: `₹${loan.interestRate}`, new: `₹${rate}`, diff: rate > loan.interestRate ? 'Increased' : 'Decreased' },
            { field: 'Daily Interest', old: fmt(oldDaily), new: fmt(Math.round(newDaily)), diff: '' },
            { field: 'Adjusted Balance', old: fmt(balance), new: fmt(Math.round(newBalance)), diff: diff >= 0 ? `+${fmt(Math.round(diff))}` : fmt(Math.round(diff)) },
          ],
        };
      }
      case 'pause_loan': {
        const days = parseInt(pauseDays) || 0;
        if (days <= 0) return null;
        return {
          changes: [
            { field: 'Pause Duration', old: '—', new: `${days} days`, diff: '' },
            { field: 'Collection', old: 'Active', new: 'Paused', diff: `No collection for ${days} days` },
            { field: 'End Date', old: loan.endDate, new: addDays(loan.endDate, days), diff: `+${days} days` },
          ],
        };
      }
    }
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview) { toast.error('Fill in restructure details.'); return; }
    if (!reason.trim()) { toast.error('Reason is required.'); return; }

    setSubmitting(true);
    try {
      await apiClient.post(API.LOANS.RESTRUCTURE(id!), {
        restructureType,
        extraDays: restructureType === 'extend_duration' ? parseInt(newDuration) : undefined,
        newInstallment: restructureType === 'reduce_installment' ? parseFloat(newInstallment) : undefined,
        newRate: restructureType === 'change_interest' ? parseFloat(newRate) : undefined,
        pauseDays: restructureType === 'pause_loan' ? parseInt(pauseDays) : undefined,
        reason,
      });
      toast.success('Loan restructured successfully.');
      navigate(`/loans/${id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Restructure failed.');
    } finally { setSubmitting(false); }
  };

  const inputClass = 'w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to={`/loans/${id}`} className="p-2 border border-border rounded-lg hover:bg-surface transition-colors cursor-pointer"><ArrowLeft className="w-5 h-5 text-muted" /></Link>
        <div>
          <h1 className="text-2xl font-bold text-heading">Restructure Loan</h1>
          <p className="text-sm text-subtle mt-1">Modify terms for #{loan.loanId}</p>
        </div>
      </div>

      {/* Current Loan */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-primary-600">#{loan.loanId}</span>
            <Badge variant="info">{loan.loanType?.replace('_', ' ')}</Badge>
            <Badge variant="success">{loan.status}</Badge>
          </div>
          <span className="text-sm text-heading font-medium">{loan.borrower?.fullName}</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { l: 'Amount', v: fmt(loan.loanAmount) },
            { l: 'Payable', v: fmt(loan.totalPayable) },
            { l: 'Paid', v: fmt(loan.totalPaid) },
            { l: 'Balance', v: fmt(loan.balance) },
            { l: 'Daily', v: fmt(loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount) },
          ].map(c => (
            <div key={c.l} className="bg-surface rounded-lg p-3 border border-border">
              <p className="text-xs text-muted mb-1">{c.l}</p>
              <p className="text-sm font-bold text-heading">{c.v}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted mt-3">Duration: {loan.durationValue} {loan.durationType} · Remaining: {remainingDays} days · End: {loan.endDate}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Type Selection */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2"><RefreshCw className="w-5 h-5 text-primary-600" /> Restructure Type</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {RESTRUCTURE_OPTIONS.map(opt => {
              const Icon = opt.icon;
              const sel = restructureType === opt.value;
              return (
                <button key={opt.value} type="button" onClick={() => setRestructureType(opt.value)}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${sel ? 'border-primary-500 bg-primary-500/5 ring-2 ring-primary-500/20' : 'border-border hover:border-primary-500/30'}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${opt.color.split(' ')[1]}`}>
                      <Icon className={`w-5 h-5 ${opt.color.split(' ')[0]}`} />
                    </div>
                    <div>
                      <p className={`text-sm font-semibold ${sel ? 'text-primary-600' : 'text-heading'}`}>{opt.label}</p>
                      <p className="text-xs text-muted mt-0.5">{opt.desc}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Input */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <h3 className="text-lg font-semibold text-heading border-b border-border pb-2">Details</h3>

          {restructureType === 'extend_duration' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">Extra Days <span className="text-danger-500">*</span></label>
              <input type="number" min="1" max="365" value={newDuration} onChange={e => setNewDuration(e.target.value)} className={inputClass} placeholder="e.g. 30" />
              <p className="text-xs text-muted">New total: {remainingDays + (parseInt(newDuration) || 0)} days</p>
            </div>
          )}
          {restructureType === 'reduce_installment' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">New Installment (₹) <span className="text-danger-500">*</span></label>
              <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted">₹</span>
                <input type="number" min="1" value={newInstallment} onChange={e => setNewInstallment(e.target.value)} className={`${inputClass} pl-8`} placeholder={`Less than ${fmt(loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount)}`} />
              </div>
            </div>
          )}
          {restructureType === 'change_interest' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">New Rate (₹ per ₹10K/day) <span className="text-danger-500">*</span></label>
              <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted">₹</span>
                <input type="number" min="1" value={newRate} onChange={e => setNewRate(e.target.value)} className={`${inputClass} pl-8`} placeholder={`Current: ₹${loan.interestRate}`} />
              </div>
            </div>
          )}
          {restructureType === 'pause_loan' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">Pause Days <span className="text-danger-500">*</span></label>
              <input type="number" min="1" max="90" value={pauseDays} onChange={e => setPauseDays(e.target.value)} className={inputClass} placeholder="e.g. 15" />
              <div className="p-3 bg-danger-500/5 border border-danger-500/20 rounded-lg flex items-start gap-3 mt-2">
                <AlertTriangle className="w-4 h-4 text-danger-600 mt-0.5 shrink-0" />
                <p className="text-xs text-danger-600">Pausing stops all collections. Use only when borrower genuinely cannot pay.</p>
              </div>
            </div>
          )}

          <div className="space-y-2 pt-2 border-t border-border">
            <label className="block text-sm font-medium text-heading">Reason <span className="text-danger-500">*</span></label>
            <textarea rows={3} value={reason} onChange={e => setReason(e.target.value)} className={`${inputClass} resize-none`} placeholder="Why is this loan being restructured?" />
          </div>
        </div>

        {/* Preview */}
        {preview && (
          <div className="bg-card border border-primary-500/20 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-primary-600"><h3 className="text-sm font-semibold text-white flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Preview</h3></div>
            <div className="p-6">
              <table className="w-full text-left border-collapse">
                <thead><tr className="border-b border-border">
                  <th className="px-4 py-3 text-xs font-semibold text-muted uppercase">Field</th>
                  <th className="px-4 py-3 text-xs font-semibold text-muted uppercase text-right">Before</th>
                  <th className="px-4 py-3 text-xs text-center"><ArrowRight className="w-4 h-4 mx-auto text-primary-600" /></th>
                  <th className="px-4 py-3 text-xs font-semibold text-muted uppercase text-right">After</th>
                  <th className="px-4 py-3 text-xs font-semibold text-muted uppercase text-right">Change</th>
                </tr></thead>
                <tbody className="divide-y divide-border">
                  {preview.changes.map(r => (
                    <tr key={r.field}><td className="px-4 py-3 text-sm font-medium text-heading">{r.field}</td><td className="px-4 py-3 text-sm text-subtle text-right">{r.old}</td><td className="px-4 py-3 text-center"><ArrowRight className="w-3 h-3 mx-auto text-muted" /></td><td className="px-4 py-3 text-sm font-bold text-primary-600 text-right">{r.new}</td><td className="px-4 py-3 text-xs text-muted text-right">{r.diff}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="bg-card border border-border rounded-xl px-6 py-4 flex items-center justify-between">
          <Link to={`/loans/${id}`} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors cursor-pointer">Cancel</Link>
          <button type="submit" disabled={!preview || !reason.trim() || submitting}
            className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Apply Restructure
          </button>
        </div>
      </form>
    </div>
  );
}
