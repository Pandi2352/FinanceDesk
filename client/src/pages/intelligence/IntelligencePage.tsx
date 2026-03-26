import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Brain, TrendingUp, AlertTriangle, Clock, IndianRupee, Eye,
  ArrowRight, ShieldAlert, Trophy, Target, Flame,
  ChevronDown, ChevronUp, Loader2,
} from 'lucide-react';
import { Badge } from '../../components/ui';
import apiClient from '../../api/client';

function fmt(v: number) { return `₹${(v || 0).toLocaleString('en-IN')}`; }

type CardId = 'active' | 'risk' | 'profit' | 'closing' | 'default';

export default function IntelligencePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expandedCard, setExpandedCard] = useState<CardId | null>('active');

  useEffect(() => {
    async function fetch() {
      try {
        const res = await apiClient.get('intelligence');
        setData(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    fetch();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="w-10 h-10 animate-spin text-primary-600 mb-4" />
      <p className="text-muted font-medium">Analyzing loan data...</p>
    </div>
  );

  const s = data?.summary || {};
  const toggle = (id: CardId) => setExpandedCard(expandedCard === id ? null : id);
  const probColor = (p: number) => p >= 70 ? 'text-danger-600' : p >= 50 ? 'text-accent-600' : 'text-blue-600';
  const probBg = (p: number) => p >= 70 ? 'bg-danger-500' : p >= 50 ? 'bg-accent-500' : 'bg-blue-500';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-heading flex items-center gap-2"><Brain className="w-6 h-6 text-primary-600" /> Loan Intelligence</h1>
        <p className="text-sm text-subtle mt-1">Smart insights across your lending portfolio.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3"><span className="text-xs font-medium text-subtle">Active Loans</span><div className="w-9 h-9 rounded-lg flex items-center justify-center bg-primary-500/10"><Target className="w-5 h-5 text-primary-600" /></div></div>
          <p className="text-2xl font-bold text-heading">{s.totalActiveLoans || 0}</p>
          <p className="text-xs text-muted mt-1">Outstanding: {fmt(s.totalOutstanding)}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3"><span className="text-xs font-medium text-subtle">Collection Rate</span><div className="w-9 h-9 rounded-lg flex items-center justify-center bg-success-500/10"><TrendingUp className="w-5 h-5 text-success-600" /></div></div>
          <p className="text-2xl font-bold text-success-600">{s.avgCollectionRate || 0}%</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3"><span className="text-xs font-medium text-subtle">At Risk</span><div className="w-9 h-9 rounded-lg flex items-center justify-center bg-danger-500/10"><ShieldAlert className="w-5 h-5 text-danger-600" /></div></div>
          <p className="text-2xl font-bold text-danger-600">{fmt(s.atRiskAmount)}</p>
          <p className="text-xs text-muted mt-1">{s.atRiskPercent || 0}% of outstanding</p>
        </div>
      </div>

      {/* Sections */}
      {[
        { id: 'active' as CardId, title: 'Most Active Borrowers', desc: 'Top borrowers by loan count', icon: Trophy, color: 'bg-primary-500/10 text-primary-600', count: data?.mostActive?.length },
        { id: 'risk' as CardId, title: 'High Risk Loans', desc: 'Poor collection + missed payments', icon: AlertTriangle, color: 'bg-danger-500/10 text-danger-600', count: data?.highRisk?.length },
        { id: 'profit' as CardId, title: 'Top Profit Loans', desc: 'Highest interest generators', icon: IndianRupee, color: 'bg-success-500/10 text-success-600', count: data?.topProfit?.length },
        { id: 'closing' as CardId, title: 'Closing Soon', desc: 'Ending within 30 days', icon: Clock, color: 'bg-accent-500/10 text-accent-600', count: data?.closingSoon?.length },
        { id: 'default' as CardId, title: 'Likely to Default', desc: 'Warning signals detected', icon: Flame, color: 'bg-danger-500/10 text-danger-600', count: data?.likelyDefaults?.length },
      ].map(section => {
        const Icon = section.icon;
        const isOpen = expandedCard === section.id;
        const items = data?.[section.id === 'active' ? 'mostActive' : section.id === 'risk' ? 'highRisk' : section.id === 'profit' ? 'topProfit' : section.id === 'closing' ? 'closingSoon' : 'likelyDefaults'] || [];

        return (
          <div key={section.id} className={`bg-card border rounded-xl overflow-hidden ${section.id === 'default' ? 'border-danger-500/20' : 'border-border'}`}>
            <button onClick={() => toggle(section.id)} className="w-full px-6 py-4 flex items-center justify-between hover:bg-surface/30 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${section.color.split(' ')[0]}`}><Icon className={`w-5 h-5 ${section.color.split(' ')[1]}`} /></div>
                <div className="text-left"><h3 className="text-sm font-semibold text-heading">{section.title}</h3><p className="text-xs text-muted">{section.desc}</p></div>
                {(section.count || 0) > 0 && <Badge variant={section.id === 'risk' || section.id === 'default' ? 'danger' : section.id === 'closing' ? 'warning' : 'info'}>{section.count}</Badge>}
              </div>
              {isOpen ? <ChevronUp className="w-5 h-5 text-muted" /> : <ChevronDown className="w-5 h-5 text-muted" />}
            </button>

            {isOpen && (
              <div className="border-t border-border">
                {items.length === 0 ? (
                  <p className="px-6 py-8 text-sm text-muted text-center">No data available</p>
                ) : section.id === 'active' ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead><tr className="bg-surface/50">
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase">#</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase">Borrower</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-center">Loans</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">Borrowed</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">Paid</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-center">On-Time</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">View</th>
                      </tr></thead>
                      <tbody className="divide-y divide-border">
                        {items.map((b: any, i: number) => (
                          <tr key={b._id} className="hover:bg-surface/30"><td className="px-6 py-3.5 text-sm font-bold text-muted">{i + 1}</td><td className="px-6 py-3.5"><p className="text-sm font-semibold text-heading">{b.name}</p><p className="text-xs text-muted">{b.area}</p></td><td className="px-6 py-3.5 text-center text-sm font-bold">{b.activeLoans}/{b.totalLoans}</td><td className="px-6 py-3.5 text-right text-sm font-semibold">{fmt(b.totalBorrowed)}</td><td className="px-6 py-3.5 text-right text-sm text-success-600 font-semibold">{fmt(b.totalPaid)}</td><td className="px-6 py-3.5 text-center"><span className={`text-sm font-bold ${b.onTimeRate >= 90 ? 'text-success-600' : b.onTimeRate >= 75 ? 'text-accent-600' : 'text-danger-600'}`}>{b.onTimeRate}%</span></td><td className="px-6 py-3.5 text-right"><Link to={`/borrowers/${b._id}`} className="p-1.5 text-subtle hover:text-primary-600 inline-flex cursor-pointer"><Eye className="w-4 h-4" /></Link></td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : section.id === 'risk' ? (
                  <div className="divide-y divide-border">
                    {items.map((l: any) => (
                      <div key={l._id} className="px-6 py-4 hover:bg-surface/30">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div>
                            <div className="flex items-center gap-2"><Link to={`/loans/${l._id}`} className="text-sm font-bold text-primary-600 cursor-pointer">#{l.loanId}</Link><span className="text-sm text-heading">{l.borrower?.fullName}</span><Badge variant={l.riskScore >= 80 ? 'danger' : 'warning'}>Risk: {l.riskScore}</Badge></div>
                            <p className="text-xs text-muted mt-1">{l.reason}</p>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right"><p className="text-xs text-muted">Balance</p><p className="text-sm font-bold">{fmt(l.balance)}</p></div>
                            <div className="text-right"><p className="text-xs text-muted">Collection</p><p className={`text-sm font-bold ${l.collectionRate < 75 ? 'text-danger-600' : 'text-heading'}`}>{l.collectionRate}%</p></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : section.id === 'profit' ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead><tr className="bg-surface/50">
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase">Loan</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase">Type</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">Amount</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-right">Interest</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-center">Profit %</th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase text-center">Status</th>
                      </tr></thead>
                      <tbody className="divide-y divide-border">
                        {items.map((l: any) => (
                          <tr key={l._id} className="hover:bg-surface/30"><td className="px-6 py-3.5"><Link to={`/loans/${l._id}`} className="text-sm font-bold text-primary-600 cursor-pointer">#{l.loanId}</Link><p className="text-xs text-muted">{l.borrower?.fullName}</p></td><td className="px-6 py-3.5"><Badge variant="info">{l.loanType?.replace('_', ' ')}</Badge></td><td className="px-6 py-3.5 text-right text-sm font-medium">{fmt(l.loanAmount)}</td><td className="px-6 py-3.5 text-right text-sm font-bold text-success-600">{fmt(l.totalInterest)}</td><td className="px-6 py-3.5 text-center text-xs font-bold text-success-600">{l.profitPercent}%</td><td className="px-6 py-3.5 text-center"><Badge variant={l.status === 'Active' ? 'success' : 'default'}>{l.status}</Badge></td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : section.id === 'closing' ? (
                  <div className="divide-y divide-border">
                    {items.map((l: any) => (
                      <div key={l._id} className={`px-6 py-4 flex items-center justify-between gap-3 ${l.daysLeft < 0 ? 'bg-danger-500/[0.02]' : ''}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${l.daysLeft < 0 ? 'bg-danger-500/10' : 'bg-surface'}`}>
                            <Clock className={`w-5 h-5 ${l.daysLeft < 0 ? 'text-danger-600' : 'text-muted'}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2"><Link to={`/loans/${l._id}`} className="text-sm font-bold text-primary-600 cursor-pointer">#{l.loanId}</Link><span className="text-sm text-heading">{l.borrower?.fullName}</span>{l.onTrack ? <Badge variant="success">On Track</Badge> : <Badge variant="danger">Off Track</Badge>}</div>
                            <p className="text-xs text-muted">End: {l.endDate} · Balance: {fmt(l.balance)}</p>
                          </div>
                        </div>
                        <p className={`text-lg font-bold ${l.daysLeft < 0 ? 'text-danger-600' : 'text-heading'}`}>{l.daysLeft < 0 ? 'Overdue' : `${l.daysLeft}d left`}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  // Likely defaults
                  <div className="divide-y divide-border">
                    {items.map((l: any) => (
                      <div key={l._id} className="px-6 py-5 bg-danger-500/[0.01]">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Link to={`/loans/${l._id}`} className="text-sm font-bold text-primary-600 cursor-pointer">#{l.loanId}</Link>
                              <span className="text-sm text-heading">{l.borrower?.fullName}</span>
                            </div>
                            <div className="flex items-center gap-3 mt-3">
                              <span className="text-xs text-muted w-24 shrink-0">Default Risk</span>
                              <div className="flex-1 bg-surface rounded-full h-3 border border-border overflow-hidden">
                                <div className={`h-3 rounded-full ${probBg(l.defaultProbability)}`} style={{ width: `${l.defaultProbability}%` }} />
                              </div>
                              <span className={`text-sm font-bold ${probColor(l.defaultProbability)}`}>{l.defaultProbability}%</span>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-3">
                              {l.signals?.map((sig: string, i: number) => (
                                <span key={i} className="flex items-center gap-1 px-2 py-1 text-[10px] font-medium bg-danger-500/5 text-danger-600 border border-danger-500/10 rounded">
                                  <AlertTriangle className="w-2.5 h-2.5" /> {sig}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right"><p className="text-xs text-muted">Amount</p><p className="text-sm font-medium">{fmt(l.loanAmount)}</p></div>
                            <div className="text-right"><p className="text-xs text-muted">Balance</p><p className="text-sm font-bold text-danger-600">{fmt(l.balance)}</p></div>
                            <Link to={`/loans/${l._id}`} className="px-3 py-2 border border-border rounded-lg text-xs font-medium hover:bg-surface cursor-pointer flex items-center gap-1">View <ArrowRight className="w-3 h-3" /></Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
