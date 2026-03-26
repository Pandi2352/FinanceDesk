import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../components/ui/Toast';
import { Badge, Modal } from '../../components/ui';
import apiClient from '../../api/client';
import API from '../../api/endpoints';
import {
  ArrowLeft, IndianRupee, Percent, Calendar, Clock, User, Plus, CreditCard,
  CheckCircle2, AlertTriangle, Banknote, MapPin, Shield, X, Phone, RefreshCw, GitBranch,
  Loader2, Pencil,
} from 'lucide-react';

function fmt(v: number) { return `₹${(v || 0).toLocaleString('en-IN')}`; }

type TabId = 'details' | 'tracker' | 'payments';

export default function LoanDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const [loan, setLoan] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('details');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentType: 'emi_payment',
    paymentMethod: 'cash',
    paymentDate: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [loanRes, paymentsRes] = await Promise.all([
        apiClient.get(API.LOANS.BY_ID(id)),
        apiClient.get(API.PAYMENTS.LIST, { params: { loanId: id } }),
      ]);
      setLoan(loanRes.data);
      setPayments(paymentsRes.data);
      
      const suggestedAmount = loanRes.data.dailyAmount || loanRes.data.weeklyAmount || loanRes.data.monthlyAmount || '';
      setPaymentForm(prev => ({ ...prev, amount: String(suggestedAmount) }));
    } catch (error) {
      console.error('Failed to fetch loan details:', error);
      toast.error('Failed to load loan details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const progressPercent = useMemo(() => {
    if (!loan) return 0;
    return Math.min(100, Math.round(((loan.totalPaid || 0) / loan.totalPayable) * 100));
  }, [loan]);

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !loan) return;

    try {
      setLoading(true);
      await apiClient.post(API.PAYMENTS.CREATE, {
        loanId: id,
        borrowerId: loan.borrower?._id,
        ...paymentForm,
        amount: Number(paymentForm.amount),
      });

      toast.success('Payment recorded successfully!');
      setShowPaymentModal(false);
      fetchData(); // Refresh data
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !loan) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="w-10 h-10 animate-spin text-primary-600 mb-4" />
      <p className="text-muted font-medium">Loading loan details...</p>
    </div>
  );

  if (!loan) return (
    <div className="p-8 text-center bg-card border border-border rounded-xl">
      <AlertTriangle className="w-12 h-12 text-warning-500 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-heading">Loan Missing</h2>
      <p className="text-muted mt-2">The loan you are looking for could not be found.</p>
      <Link to="/loans" className="inline-block mt-4 text-primary-600 font-medium">Back to Loans</Link>
    </div>
  );

  const tabs: { id: TabId; label: string }[] = [
    { id: 'details', label: 'Loan Details' },
    { id: 'tracker', label: 'Collection Tracker' },
    { id: 'payments', label: 'Payment History' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link to="/loans" className="flex items-center gap-2 text-sm font-medium text-subtle hover:text-heading transition-colors cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Loans
        </Link>
        <div className="flex items-center gap-3">
          <Badge variant={loan.status === 'Closed' ? 'success' : loan.status === 'Overdue' ? 'danger' : 'info'}>{loan.status}</Badge>
          <button onClick={() => fetchData()} className="p-2 border border-border rounded-lg hover:bg-surface transition-colors cursor-pointer">
            <RefreshCw className="w-4 h-4 text-muted" />
          </button>
          <Link to={`/loans/${id}/edit`} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2 cursor-pointer">
            <Pencil className="w-4 h-4 text-muted" /> Edit
          </Link>
          <button onClick={() => setShowPaymentModal(true)} className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
            <Plus className="w-4 h-4" /> Record Payment
          </button>
        </div>
      </div>

      {/* Header Card */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-heading">Loan #{loan.loanId}</h1>
              <div className="flex items-center gap-2 text-[10px] font-medium text-muted bg-surface/50 px-2 py-0.5 rounded border border-border">
                <User className="w-3 h-3 text-muted" /> Added by <span className="text-primary-600 font-bold">{loan.createdBy?.name || 'Admin'}</span>
                <span className="opacity-30">·</span>
                <Clock className="w-3 h-3" /> {new Date(loan.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <Link to={`/borrowers/${loan.borrower?._id}`} className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium mt-1 cursor-pointer">
              <User className="w-4 h-4" /> {loan.borrower?.fullName || 'Deleted Borrower'} — {loan.borrower?.mobile || '—'}
            </Link>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="info">{loan.loanType?.replace('_', ' ')}</Badge>
            <Badge variant="purple">{loan.interestMethod?.replace('_', ' ')}</Badge>
            <Badge variant={loan.loanCategory === 'Risk Customer' ? 'danger' : 'success'}>{loan.loanCategory}</Badge>
          </div>
        </div>

        {/* Summary Info Cells */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Principal', value: fmt(loan.loanAmount), icon: IndianRupee, color: 'bg-primary-500/10 text-primary-600' },
            { label: 'Interest', value: fmt(loan.totalInterest), icon: Percent, color: 'bg-indigo-500/10 text-indigo-600' },
            { label: 'Total Payable', value: fmt(loan.totalPayable), icon: Banknote, color: 'bg-blue-500/10 text-blue-600' },
            { label: 'Paid', value: fmt(loan.totalPaid), icon: CheckCircle2, color: 'bg-success-500/10 text-success-600' },
            { label: 'Outstanding', value: fmt(loan.balance), icon: Clock, color: 'bg-danger-500/10 text-danger-600' },
          ].map(card => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="bg-surface rounded-xl p-4 border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color.split(' ')[0]}`}>
                    <Icon className={`w-4 h-4 ${card.color.split(' ')[1]}`} />
                  </div>
                  <span className="text-xs font-medium text-muted">{card.label}</span>
                </div>
                <p className="text-lg font-bold text-heading">{card.value}</p>
              </div>
            );
          })}
        </div>

        {/* Progress Display */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-subtle">Collection Progress</span>
            <span className="text-xs font-bold text-heading">{progressPercent}%</span>
          </div>
          <div className="w-full bg-surface rounded-full h-2.5 border border-border overflow-hidden">
            <div className="h-2.5 bg-primary-600 transition-all duration-500 ease-out" style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="flex justify-between mt-1.5 px-0.5">
            <p className="text-[10px] text-muted font-medium">Earned: {fmt(loan.totalPaid)}</p>
            <p className="text-[10px] text-muted font-medium">Target: {fmt(loan.totalPayable)}</p>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-border">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`pb-3 text-sm font-semibold transition-colors relative cursor-pointer whitespace-nowrap ${activeTab === tab.id ? 'text-primary-600' : 'text-subtle hover:text-heading'}`}>
              {tab.label}
              {activeTab === tab.id && <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-primary-600 rounded-t-full" />}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Contents */}
      <div className="min-h-[400px]">
        {activeTab === 'details' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <h4 className="text-xs font-bold text-muted uppercase tracking-wider border-b border-border pb-2">Loan Setup</h4>
              {[
                { l: 'Type', v: loan.loanType?.replace('_', ' ') },
                { l: 'Interest Method', v: loan.interestMethod?.replace('_', ' ') },
                { l: 'Rate', v: loan.interestMethod === 'meter_daily' ? `₹${loan.interestRate} per ₹10K/day` : `${loan.interestRate}%` },
                { l: 'Tenure', v: `${loan.durationValue} ${loan.durationType}` },
                { l: 'EMI / Installment', v: loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount ? fmt(loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount) : 'N/A' },
                { l: 'Start Date', v: new Date(loan.interestStartDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) },
                { l: 'End Date', v: new Date(loan.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) },
              ].map(r => (
                <div key={r.l} className="flex justify-between text-sm"><span className="text-muted">{r.l}</span><span className="font-semibold text-heading capitalize">{r.v}</span></div>
              ))}
            </div>

            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <h4 className="text-xs font-bold text-muted uppercase tracking-wider border-b border-border pb-2">Compliance & Security</h4>
              {[
                { l: 'Disbursement', v: loan.disbursementDate },
                { l: 'Release Via', v: loan.paymentMode },
                { l: 'Officer', v: loan.givenBy },
                { l: 'Advance Amount', v: loan.advanceAmount ? fmt(loan.advanceAmount) : '—' },
                { l: 'Collateral Info', v: loan.collateral },
                { l: 'Guarantor', v: loan.guarantorName ? `${loan.guarantorName} (${loan.guarantorPhone})` : 'None' },
                { l: 'Risk Category', v: loan.loanCategory },
              ].map(r => (
                <div key={r.l} className="flex justify-between text-sm"><span className="text-muted">{r.l}</span><span className="font-semibold text-heading capitalize">{r.v}</span></div>
              ))}
            </div>

            <div className="bg-card border border-border rounded-xl p-6 lg:col-span-2">
              <h4 className="text-xs font-bold text-muted uppercase tracking-wider border-b border-border pb-2 mb-3">Operational Notes</h4>
              <p className="text-sm text-heading leading-relaxed">{loan.notes || 'No administrative notes provided for this loan segment.'}</p>
            </div>
          </div>
        )}

        {/* Collection Tracker - Simple Grid for now */}
        {activeTab === 'tracker' && (
          <div className="bg-card border border-border rounded-xl p-8 text-center animate-in zoom-in-95 duration-300">
            <GitBranch className="w-12 h-12 text-primary-600/20 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-heading">Visual Tracker in Development</h3>
            <p className="text-sm text-subtle max-w-md mx-auto mt-2">Historical payment tracking and projected schedules will be available here soon.</p>
          </div>
        )}

        {/* Payments History */}
        {activeTab === 'payments' && (
          <div className="bg-card border border-border rounded-xl overflow-hidden animate-in fade-in duration-300">
            {payments.length === 0 ? (
              <div className="p-12 text-center">
                <Banknote className="w-12 h-12 text-muted/20 mx-auto mb-4" />
                <p className="text-muted font-medium">No payment records found.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-surface/50 border-b border-border">
                      <th className="px-6 py-4 text-xs font-bold text-muted uppercase">Date</th>
                      <th className="px-6 py-4 text-xs font-bold text-muted uppercase text-center">Type</th>
                      <th className="px-6 py-4 text-xs font-bold text-muted uppercase text-center">Method</th>
                      <th className="px-6 py-4 text-xs font-bold text-muted uppercase text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {payments.map(p => (
                      <tr key={p._id} className="hover:bg-surface/30 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-heading">
                          {new Date(p.paymentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant="info">{p.paymentType?.replace('_', ' ')}</Badge>
                        </td>
                        <td className="px-6 py-4 text-center text-sm font-medium text-muted uppercase">{p.paymentMethod}</td>
                        <td className="px-6 py-4 text-right font-bold text-success-600">+{fmt(p.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Payment Entry Modal */}
      <Modal open={showPaymentModal} onClose={() => setShowPaymentModal(false)} title={`Quick Pay: #${loan.loanId}`}
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button onClick={() => setShowPaymentModal(false)} className="px-4 py-2 text-sm font-medium text-muted hover:text-heading">Cancel</button>
            <button onClick={handlePaymentSubmit} className="px-6 py-2 bg-primary-600 text-white text-sm font-bold rounded-lg hover:bg-primary-700 transition-all flex items-center gap-2">
              <IndianRupee className="w-4 h-4" /> Confirm Payment
            </button>
          </div>
        }>
        <form className="space-y-5">
          <div className="p-4 bg-primary-600/5 border border-primary-600/10 rounded-xl">
            <div className="flex justify-between items-center text-sm mb-1">
              <span className="text-subtle font-medium">Available Balance</span>
              <span className="text-primary-600 font-bold">{fmt(loan.balance)}</span>
            </div>
            <div className="w-full bg-border/40 h-1.5 rounded-full mt-2">
              <div className="h-full bg-primary-600 rounded-full" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-muted uppercase ml-1">Payment Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-primary-600">₹</span>
              <input type="number" value={paymentForm.amount} onChange={e => setPaymentForm(p => ({ ...p, amount: e.target.value }))}
                className="w-full pl-10 pr-4 py-3.5 bg-surface border border-border rounded-xl text-lg font-bold text-heading focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-muted uppercase ml-1">Payment Type</label>
              <select value={paymentForm.paymentType} onChange={e => setPaymentForm(p => ({ ...p, paymentType: e.target.value }))}
                className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-sm font-medium text-heading focus:border-primary-500 outline-none">
                <option value="emi_payment">Normal EMI</option>
                <option value="interest_only">Interest Only</option>
                <option value="partial_payment">Partial Pay</option>
                <option value="full_settlement">Full Settlement</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-muted uppercase ml-1">Method</label>
              <select value={paymentForm.paymentMethod} onChange={e => setPaymentForm(p => ({ ...p, paymentMethod: e.target.value }))}
                className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-sm font-medium text-heading focus:border-primary-500 outline-none">
                <option value="cash">Cash</option>
                <option value="upi">UPI/Digital</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-muted uppercase ml-1">Date</label>
            <input type="date" value={paymentForm.paymentDate} onChange={e => setPaymentForm(p => ({ ...p, paymentDate: e.target.value }))}
              className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-sm font-medium text-heading focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none" />
          </div>
        </form>
      </Modal>
    </div>
  );
}
