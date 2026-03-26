import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Banknote, CreditCard, XCircle, AlertTriangle, CheckCircle2,
  ShieldAlert, RefreshCw, PauseCircle, Clock, IndianRupee, Calendar,
  ChevronDown, ChevronUp, User, TrendingUp, Loader2,
} from 'lucide-react';
import { Badge } from '../../components/ui';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

function fmt(v: number) { return `₹${(v || 0).toLocaleString('en-IN')}`; }

const EVENT_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  loan_created: { icon: Banknote, color: 'text-primary-600', bg: 'bg-primary-500' },
  disbursed: { icon: IndianRupee, color: 'text-blue-600', bg: 'bg-blue-500' },
  payment: { icon: CreditCard, color: 'text-success-600', bg: 'bg-success-500' },
  missed: { icon: XCircle, color: 'text-danger-600', bg: 'bg-danger-500' },
  overdue_detected: { icon: AlertTriangle, color: 'text-danger-600', bg: 'bg-danger-500' },
  recovery_call: { icon: ShieldAlert, color: 'text-accent-600', bg: 'bg-accent-500' },
  recovery_visit: { icon: ShieldAlert, color: 'text-purple-600', bg: 'bg-purple-500' },
  restructured: { icon: RefreshCw, color: 'text-blue-600', bg: 'bg-blue-500' },
  paused: { icon: PauseCircle, color: 'text-accent-600', bg: 'bg-accent-500' },
  resumed: { icon: TrendingUp, color: 'text-primary-600', bg: 'bg-primary-500' },
  partial_payment: { icon: CreditCard, color: 'text-purple-600', bg: 'bg-purple-500' },
  full_settlement: { icon: CheckCircle2, color: 'text-success-600', bg: 'bg-success-500' },
  loan_closed: { icon: CheckCircle2, color: 'text-success-600', bg: 'bg-success-600' },
};

const DEFAULT_CONFIG = { icon: Clock, color: 'text-muted', bg: 'bg-border' };

export default function LoanTimeline() {
  const { id } = useParams<{ id: string }>();
  const [loan, setLoan] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'payments' | 'missed' | 'actions'>('all');
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    if (!id) return;
    async function fetch() {
      try {
        const [loanRes, timelineRes, statsRes] = await Promise.all([
          apiClient.get(API.LOANS.BY_ID(id!)),
          apiClient.get(API.LOANS.TIMELINE(id!)),
          apiClient.get(API.LOANS.TIMELINE(id!) + '/stats'),
        ]);
        setLoan(loanRes.data);
        setEvents(timelineRes.data || []);
        setStats(statsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, [id]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="w-10 h-10 animate-spin text-primary-600 mb-4" />
      <p className="text-muted font-medium">Loading timeline...</p>
    </div>
  );

  const filteredEvents = events.filter(e => {
    if (filterType === 'all') return true;
    if (filterType === 'payments') return ['payment', 'partial_payment', 'full_settlement', 'disbursed'].includes(e.eventType);
    if (filterType === 'missed') return ['missed', 'overdue_detected'].includes(e.eventType);
    if (filterType === 'actions') return ['recovery_call', 'recovery_visit', 'restructured', 'paused', 'resumed'].includes(e.eventType);
    return true;
  });

  // Group by month
  const grouped: Record<string, any[]> = {};
  filteredEvents.forEach(e => {
    const month = new Date(e.eventDate).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    if (!grouped[month]) grouped[month] = [];
    grouped[month].push(e);
  });

  const progressPercent = loan ? Math.min(100, Math.round(((loan.totalPaid || 0) / loan.totalPayable) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to={`/loans/${id}`} className="p-2 border border-border rounded-lg hover:bg-surface transition-colors cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-muted" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-heading">Loan Timeline</h1>
          <p className="text-sm text-subtle mt-1">Complete lifecycle of Loan #{loan?.loanId || id}</p>
        </div>
      </div>

      {/* Loan Summary */}
      {loan && (
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-primary-600">#{loan.loanId}</span>
              <Badge variant="info">{loan.loanType?.replace('_', ' ')}</Badge>
              <Badge variant={loan.status === 'Closed' ? 'success' : loan.status === 'Overdue' ? 'danger' : 'info'}>{loan.status}</Badge>
            </div>
            <Link to={`/borrowers/${loan.borrower?._id}`} className="text-sm text-primary-600 hover:text-primary-700 font-medium cursor-pointer flex items-center gap-1">
              <User className="w-4 h-4" /> {loan.borrower?.fullName}
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div><p className="text-xs text-muted">Amount</p><p className="text-sm font-bold text-heading">{fmt(loan.loanAmount)}</p></div>
            <div><p className="text-xs text-muted">Payable</p><p className="text-sm font-bold text-heading">{fmt(loan.totalPayable)}</p></div>
            <div><p className="text-xs text-muted">Paid</p><p className="text-sm font-bold text-success-600">{fmt(loan.totalPaid)}</p></div>
            <div><p className="text-xs text-muted">Balance</p><p className="text-sm font-bold text-danger-600">{fmt(loan.balance)}</p></div>
          </div>
          <div className="mt-3">
            <div className="w-full bg-surface rounded-full h-2 border border-border">
              <div className="h-2 rounded-full bg-primary-600" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </div>
      )}

      {/* Filter Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { id: 'payments' as const, label: 'Payments', count: stats?.totalPayments || 0, color: 'success' },
          { id: 'missed' as const, label: 'Missed', count: stats?.totalMissed || 0, color: 'danger' },
          { id: 'actions' as const, label: 'Recovery', count: stats?.totalRecoveryActions || 0, color: 'accent' },
          { id: 'all' as const, label: 'All Events', count: stats?.totalEvents || events.length, color: 'primary' },
        ].map(f => (
          <button key={f.id} onClick={() => setFilterType(filterType === f.id ? 'all' : f.id)}
            className={`bg-card border rounded-xl p-3 text-center transition-all cursor-pointer ${filterType === f.id ? `border-${f.color}-500 bg-${f.color}-500/5` : 'border-border hover:border-primary-500/30'}`}>
            <p className={`text-lg font-bold text-${f.color}-600`}>{f.count}</p>
            <p className="text-[10px] text-muted font-medium">{f.label}</p>
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <button onClick={() => setExpanded(!expanded)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-surface/30 transition-colors cursor-pointer border-b border-border">
          <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary-600" /> Event Timeline ({filteredEvents.length} events)
          </h3>
          {expanded ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
        </button>

        {expanded && (
          <div className="p-6">
            {Object.keys(grouped).length === 0 ? (
              <p className="text-sm text-muted text-center py-8">No timeline events recorded yet.</p>
            ) : (
              Object.entries(grouped).map(([month, monthEvents]) => (
                <div key={month} className="mb-8 last:mb-0">
                  <div className="flex items-center gap-3 mb-4">
                    <Calendar className="w-4 h-4 text-primary-600" />
                    <h4 className="text-xs font-bold text-primary-600 uppercase tracking-wider">{month}</h4>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  <div className="relative ml-4">
                    <div className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-border" />
                    <div className="space-y-4">
                      {monthEvents.map((event: any) => {
                        const config = EVENT_CONFIG[event.eventType] || DEFAULT_CONFIG;
                        const Icon = config.icon;
                        return (
                          <div key={event._id} className="relative flex items-start gap-4">
                            <div className={`w-6 h-6 rounded-full ${config.bg} flex items-center justify-center shrink-0 z-10 ring-4 ring-card`}>
                              <Icon className="w-3 h-3 text-white" />
                            </div>
                            <div className={`flex-1 min-w-0 pb-1 ${event.eventType === 'missed' || event.eventType === 'overdue_detected' ? 'bg-danger-500/[0.02] -mx-2 px-2 py-2 rounded-lg border border-danger-500/10' : ''}`}>
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className={`text-sm font-semibold ${config.color}`}>{event.title}</span>
                                    {event.amount && (
                                      <span className={`text-sm font-bold ${['payment', 'partial_payment', 'full_settlement'].includes(event.eventType) ? 'text-success-600' : event.eventType === 'missed' ? 'text-danger-600' : 'text-heading'}`}>
                                        {['payment', 'partial_payment', 'full_settlement'].includes(event.eventType) ? '+' : ''}{fmt(event.amount)}
                                      </span>
                                    )}
                                  </div>
                                  {event.description && <p className="text-xs text-subtle mt-0.5">{event.description}</p>}
                                  {event.meta && <p className="text-[11px] text-muted mt-1">{event.meta}</p>}
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="text-xs font-medium text-heading">{new Date(event.eventDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</p>
                                  {event.balanceAfter != null && <p className="text-[10px] text-muted mt-0.5">Bal: {fmt(event.balanceAfter)}</p>}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
