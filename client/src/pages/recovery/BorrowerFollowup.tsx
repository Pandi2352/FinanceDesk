import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Phone, MapPin, User, AlertTriangle, IndianRupee,
  Clock, Calendar, MessageSquare, Plus, CheckCircle2, XCircle,
  Shield, FileText, Loader2,
} from 'lucide-react';
import { Badge } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

function fmt(v: number) { return `₹${(v || 0).toLocaleString('en-IN')}`; }

type FollowupType = 'called' | 'visited' | 'promised' | 'no_response' | 'partial_paid' | 'legal_warning';

const FOLLOWUP_TYPES: { value: FollowupType; label: string; icon: React.ElementType; color: string }[] = [
  { value: 'called', label: 'Called Borrower', icon: Phone, color: 'text-blue-600 bg-blue-500/10' },
  { value: 'visited', label: 'Visited in Person', icon: MapPin, color: 'text-purple-600 bg-purple-500/10' },
  { value: 'promised', label: 'Promised to Pay', icon: CheckCircle2, color: 'text-success-600 bg-success-500/10' },
  { value: 'no_response', label: 'No Response', icon: XCircle, color: 'text-danger-600 bg-danger-500/10' },
  { value: 'partial_paid', label: 'Partial Payment Made', icon: IndianRupee, color: 'text-accent-600 bg-accent-500/10' },
  { value: 'legal_warning', label: 'Legal Warning Given', icon: Shield, color: 'text-danger-600 bg-danger-500/10' },
];

export default function BorrowerFollowup() {
  const { borrowerId } = useParams<{ borrowerId: string }>();
  const toast = useToast();

  const [borrower, setBorrower] = useState<any>(null);
  const [recovery, setRecovery] = useState<any>(null);
  const [followups, setFollowups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddFollowup, setShowAddFollowup] = useState(false);
  const [followupType, setFollowupType] = useState<FollowupType>('called');
  const [followupNotes, setFollowupNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!borrowerId) return;
    async function fetch() {
      try {
        const [bRes, rRes, fRes] = await Promise.all([
          apiClient.get(API.BORROWERS.BY_ID(borrowerId!)),
          apiClient.get(API.RECOVERY.BORROWER(borrowerId!)),
          apiClient.get(API.RECOVERY.FOLLOWUPS(borrowerId!)),
        ]);
        setBorrower(bRes.data);
        setRecovery(rRes.data);
        setFollowups(fRes.data || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    fetch();
  }, [borrowerId]);

  const handleAddFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followupNotes.trim()) { toast.error('Please add notes.'); return; }
    if (!recovery?.overdueLoans?.[0]) { toast.error('No overdue loan found.'); return; }

    setSubmitting(true);
    try {
      await apiClient.post(API.RECOVERY.FOLLOWUP, {
        loanId: recovery.overdueLoans[0]._id,
        borrowerId,
        followupType,
        notes: followupNotes,
      });
      toast.success('Follow-up recorded.');
      setShowAddFollowup(false);
      setFollowupNotes('');
      // Refresh followups
      const fRes = await apiClient.get(API.RECOVERY.FOLLOWUPS(borrowerId!));
      setFollowups(fRes.data || []);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save follow-up.');
    } finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="w-10 h-10 animate-spin text-primary-600 mb-4" />
      <p className="text-muted font-medium">Loading recovery data...</p>
    </div>
  );

  if (!borrower) return (
    <div className="space-y-6">
      <Link to="/recovery" className="flex items-center gap-2 text-sm font-medium text-subtle hover:text-heading cursor-pointer"><ArrowLeft className="w-4 h-4" /> Back</Link>
      <div className="bg-card border border-border rounded-xl p-16 text-center"><p className="text-sm text-muted">Borrower not found.</p></div>
    </div>
  );

  const totalOverdue = recovery?.totalOverdue || 0;
  const totalBalance = recovery?.totalBalance || 0;
  const overdueLoans = recovery?.overdueLoans || [];
  const topLoan = overdueLoans[0];

  const inputClass = 'w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/recovery" className="flex items-center gap-2 text-sm font-medium text-subtle hover:text-heading cursor-pointer"><ArrowLeft className="w-4 h-4" /> Back to Recovery</Link>
        <button onClick={() => setShowAddFollowup(!showAddFollowup)} className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
          <Plus className="w-4 h-4" /> Add Follow-up
        </button>
      </div>

      {/* Borrower Header */}
      <div className="bg-card border border-danger-500/20 rounded-xl p-6">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-full bg-danger-500/10 flex items-center justify-center border border-danger-500/20 shrink-0">
            <User className="w-7 h-7 text-danger-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-xl font-bold text-heading">{borrower.fullName}</h1>
              <Badge variant="danger">{borrower.riskLevel || 'High'} Risk</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-6 mt-3">
              <a href={`tel:${borrower.mobile}`} className="flex items-center gap-2 text-sm text-primary-600 cursor-pointer"><Phone className="w-4 h-4" /> {borrower.mobile}</a>
              {borrower.city && <span className="flex items-center gap-2 text-sm text-subtle"><MapPin className="w-4 h-4 text-muted" /> {borrower.city}</span>}
            </div>
            {borrower.refName && (
              <div className="mt-3 p-3 bg-surface rounded-lg border border-border">
                <p className="text-xs text-muted mb-1">Reference Person</p>
                <span className="text-sm font-medium text-heading">{borrower.refName}</span>
                {borrower.refMobile && <a href={`tel:${borrower.refMobile}`} className="ml-3 text-xs text-primary-600 cursor-pointer">{borrower.refMobile}</a>}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
          <div className="text-center"><p className="text-xs text-muted mb-1">Overdue Amount</p><p className="text-xl font-bold text-danger-600">{fmt(totalOverdue)}</p></div>
          <div className="text-center"><p className="text-xs text-muted mb-1">Total Balance</p><p className="text-xl font-bold text-heading">{fmt(totalBalance)}</p></div>
          <div className="text-center"><p className="text-xs text-muted mb-1">Overdue Loans</p><p className="text-xl font-bold text-heading">{overdueLoans.length}</p></div>
          <div className="text-center"><p className="text-xs text-muted mb-1">Follow-ups</p><p className="text-xl font-bold text-heading">{followups.length}</p></div>
        </div>
      </div>

      {/* Overdue Loans */}
      {overdueLoans.length > 0 && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border"><h3 className="text-sm font-semibold text-heading flex items-center gap-2"><FileText className="w-4 h-4 text-primary-600" /> Overdue Loans</h3></div>
          <div className="divide-y divide-border">
            {overdueLoans.map((loan: any) => (
              <div key={loan._id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link to={`/loans/${loan._id}`} className="text-sm font-bold text-primary-600 cursor-pointer">#{loan.loanId}</Link>
                    <Badge variant="info">{loan.loanType?.replace('_', ' ')}</Badge>
                    {loan.daysOverdue > 0 && <Badge variant="danger">{loan.daysOverdue}d overdue</Badge>}
                  </div>
                  <p className="text-xs text-muted mt-1">Missed: {loan.missedPayments} · Last paid: {loan.lastPaymentDate ? new Date(loan.lastPaymentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'Never'}</p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right"><p className="text-xs text-muted">Overdue</p><p className="text-lg font-bold text-danger-600">{fmt(loan.overdueAmount)}</p></div>
                  <div className="text-right"><p className="text-xs text-muted">Balance</p><p className="text-sm font-bold text-heading">{fmt(loan.balance)}</p></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Followup Form */}
      {showAddFollowup && (
        <div className="bg-card border border-primary-500/20 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-primary-600"><h3 className="text-sm font-semibold text-white flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Record Follow-up</h3></div>
          <form onSubmit={handleAddFollowup} className="p-6 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FOLLOWUP_TYPES.map(ft => {
                const Icon = ft.icon;
                return (
                  <button key={ft.value} type="button" onClick={() => setFollowupType(ft.value)}
                    className={`p-3 rounded-lg border-2 text-left transition-all cursor-pointer flex items-center gap-2 ${followupType === ft.value ? 'border-primary-500 bg-primary-500/5' : 'border-border hover:border-primary-500/30'}`}>
                    <Icon className={`w-4 h-4 ${ft.color.split(' ')[0]}`} />
                    <span className={`text-xs font-semibold ${followupType === ft.value ? 'text-primary-600' : 'text-heading'}`}>{ft.label}</span>
                  </button>
                );
              })}
            </div>
            <textarea rows={3} value={followupNotes} onChange={e => setFollowupNotes(e.target.value)} className={`${inputClass} resize-none`} placeholder="What happened? When will they pay?" />
            <div className="flex items-center justify-end gap-3">
              <button type="button" onClick={() => setShowAddFollowup(false)} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg cursor-pointer">Cancel</button>
              <button type="submit" disabled={submitting} className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 flex items-center gap-2 cursor-pointer disabled:opacity-50">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />} Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Followup Timeline */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-semibold text-heading flex items-center gap-2"><Clock className="w-4 h-4 text-primary-600" /> Follow-up History</h3>
          <span className="text-xs text-muted">{followups.length} entries</span>
        </div>
        <div className="p-6">
          {followups.length === 0 ? (
            <p className="text-sm text-muted text-center py-8">No follow-ups recorded yet.</p>
          ) : (
            <div className="relative">
              <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-border" />
              <div className="space-y-6">
                {followups.map((f: any) => {
                  const typeCfg = FOLLOWUP_TYPES.find(ft => ft.value === f.followupType);
                  const Icon = typeCfg?.icon || MessageSquare;
                  const colorClass = typeCfg?.color || 'text-muted bg-surface';
                  return (
                    <div key={f._id} className="relative flex items-start gap-4">
                      <div className={`w-8 h-8 rounded-full ${colorClass.split(' ')[1]} flex items-center justify-center shrink-0 z-10 border-2 border-card`}>
                        <Icon className={`w-3.5 h-3.5 ${colorClass.split(' ')[0]}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-heading">{typeCfg?.label || f.followupType}</span>
                          <span className="text-xs text-muted">by {f.addedBy?.name || 'Admin'}</span>
                        </div>
                        <p className="text-sm text-subtle mt-1 leading-relaxed">{f.notes}</p>
                        <p className="text-xs text-muted mt-1.5 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(f.followupDate).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
