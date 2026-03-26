import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Search, User, Phone, MapPin, IndianRupee,
  CreditCard, Save, CheckCircle2, Banknote,
  FileText, MapPinned, UserCheck, Loader2
} from 'lucide-react';
import { Badge } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

function fmt(v: number) { return `₹${v.toLocaleString('en-IN')}`; }

const PAYMENT_TYPES = [
  { value: 'emi_payment', label: 'EMI / Installment', desc: 'Regular daily/weekly/monthly payment' },
  { value: 'interest_only', label: 'Interest Only', desc: 'Pay only interest, principal stays' },
  { value: 'partial_payment', label: 'Partial Payment', desc: 'Pay any custom amount' },
  { value: 'full_settlement', label: 'Full Settlement', desc: 'Clear entire remaining balance' },
  { value: 'penalty_payment', label: 'Penalty Payment', desc: 'Late fee or penalty amount' },
];

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash', icon: Banknote },
  { value: 'upi', label: 'UPI', icon: CreditCard },
  { value: 'bank_transfer', label: 'Bank Transfer', icon: IndianRupee },
  { value: 'cheque', label: 'Cheque', icon: FileText },
];

export default function RecordPayment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  // Loading states
  const [loadingBorrowers, setLoadingBorrowers] = useState(false);
  const [loadingLoans, setLoadingLoans] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Step tracking
  const [step, setStep] = useState(1); // 1: Borrower, 2: Loan, 3: Payment

  // Data
  const [borrowers, setBorrowers] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);

  // Selection
  const [selectedBorrowerId, setSelectedBorrowerId] = useState('');
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [borrowerSearch, setBorrowerSearch] = useState('');

  // Form
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentType, setPaymentType] = useState('emi_payment');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [collectorName, setCollectorName] = useState('');
  const [collectionArea, setCollectionArea] = useState('');
  const [notes, setNotes] = useState('');

  // Fetch borrowers
  useEffect(() => {
    const fetchBorrowers = async () => {
      try {
        setLoadingBorrowers(true);
        const res = await apiClient.get(API.BORROWERS.LIST);
        setBorrowers(res.data);
      } catch (err) {
        toast.error('Failed to load borrowers');
      } finally {
        setLoadingBorrowers(false);
      }
    };
    fetchBorrowers();
  }, []);

  // Pre-select loan from URL params (e.g., from Collections page quick-collect)
  useEffect(() => {
    const loanId = searchParams.get('loanId');
    if (!loanId || loans.length > 0) return; // only auto-fill before loan list is loaded
    const prefill = async () => {
      try {
        const res = await apiClient.get(API.LOANS.BY_ID(loanId));
        const loan = res.data;
        if (loan?.borrower?._id) {
          setSelectedBorrowerId(loan.borrower._id);
          setSelectedLoanId(loanId);
          // Suggest EMI amount
          const amt = loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount || '';
          setPaymentAmount(String(amt));
          setStep(3); // jump straight to payment form
        }
      } catch (e) {
        // no-op, user can select manually
      }
    };
    prefill();
  }, [searchParams]);

  // Fetch loans when borrower is selected
  useEffect(() => {
    if (!selectedBorrowerId) return;
    const fetchLoans = async () => {
      try {
        setLoadingLoans(true);
        const res = await apiClient.get(API.LOANS.LIST, { params: { borrowerId: selectedBorrowerId } });
        setLoans(res.data.filter((l: any) => l.status !== 'Closed'));
      } catch (err) {
        toast.error('Failed to load active loans');
      } finally {
        setLoadingLoans(false);
      }
    };
    fetchLoans();
  }, [selectedBorrowerId]);

  const filteredBorrowers = useMemo(() => {
    if (!borrowerSearch) return borrowers;
    const s = borrowerSearch.toLowerCase();
    return borrowers.filter(b => b.fullName?.toLowerCase().includes(s) || b.mobile?.includes(s));
  }, [borrowers, borrowerSearch]);

  const selectedBorrower = borrowers.find(b => b._id === selectedBorrowerId);
  const selectedLoan = loans.find(l => l._id === selectedLoanId);

  // Payment calculation
  const paymentPreview = useMemo(() => {
    if (!selectedLoan) return null;
    const amount = parseFloat(paymentAmount) || 0;
    if (amount <= 0) return null;

    const newTotalPaid = (selectedLoan.totalPaid || 0) + amount;
    const updatedBalance = selectedLoan.totalPayable - newTotalPaid;
    const loanCompleted = updatedBalance <= 0;

    return {
      amount,
      newTotalPaid,
      updatedBalance: Math.max(0, updatedBalance),
      loanCompleted,
      loanStatus: loanCompleted ? 'Closed' : 'Active',
    };
  }, [selectedLoan, paymentAmount]);

  const autoFillAmount = (type: string) => {
    if (!selectedLoan) return;
    setPaymentType(type);
    switch (type) {
      case 'emi_payment':
        // Handle regular installment calculation from loan sub-modules if needed
        // For now, if dailyAmount exists, use it
        setPaymentAmount(String(selectedLoan.dailyAmount || selectedLoan.weeklyAmount || selectedLoan.monthlyAmount || ''));
        break;
      case 'full_settlement':
        setPaymentAmount(String(selectedLoan.balance));
        break;
      default:
        setPaymentAmount('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentPreview || !selectedLoanId || !selectedBorrowerId) return;

    try {
      setSubmitting(true);
      await apiClient.post(API.PAYMENTS.CREATE, {
        loanId: selectedLoanId,
        borrowerId: selectedBorrowerId,
        amount: paymentPreview.amount,
        paymentDate,
        paymentType,
        paymentMethod,
        collectorName,
        collectionArea,
        notes,
      });

      toast.success(`Payment of ${fmt(paymentPreview.amount)} recorded successfully!`);
      navigate('/payments');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/payments" className="p-2 border border-border rounded-lg hover:bg-surface transition-colors">
          <ArrowLeft className="w-5 h-5 text-muted" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-heading">Record Payment</h1>
          <p className="text-sm text-subtle mt-1">
            {step === 1 ? 'Select a borrower' : step === 2 ? 'Choose the loan' : 'Enter payment details'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {[
          { n: 1, label: 'Borrower' },
          { n: 2, label: 'Loan' },
          { n: 3, label: 'Payment' },
        ].map((s, i) => (
          <div key={s.n} className="flex items-center flex-1">
            <button
              type="button"
              onClick={() => {
                if (s.n < step) setStep(s.n);
              }}
              className={`flex items-center gap-2 ${step === s.n ? 'text-primary-600' : step > s.n ? 'text-success-600 cursor-pointer' : 'text-muted'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                step === s.n ? 'border-primary-500 bg-primary-500/10 text-primary-600' :
                step > s.n ? 'border-success-500 bg-success-500/10 text-success-600' :
                'border-border bg-surface text-muted'
              }`}>
                {step > s.n ? <CheckCircle2 className="w-4 h-4" /> : s.n}
              </div>
              <span className="text-sm font-semibold hidden sm:block">{s.label}</span>
            </button>
            {i < 2 && <div className={`flex-1 h-0.5 mx-3 rounded-full ${step > s.n ? 'bg-success-500' : 'bg-border'}`} />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold text-heading flex items-center gap-2">
            <User className="w-5 h-5 text-primary-600" /> Select Borrower
          </h3>

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search by name or mobile..."
              value={borrowerSearch}
              onChange={e => setBorrowerSearch(e.target.value)}
              className={`${inputClass} pl-11`}
            />
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {loadingBorrowers ? (
              <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary-600" /></div>
            ) : filteredBorrowers.length > 0 ? (
              filteredBorrowers.map(b => (
                <button
                  key={b._id}
                  type="button"
                  onClick={() => { setSelectedBorrowerId(b._id); setSelectedLoanId(''); setStep(2); }}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    selectedBorrowerId === b._id ? 'border-primary-500 bg-primary-500/5' : 'border-border hover:border-primary-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-600/10 flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-heading">{b.name}</p>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1 text-xs text-muted"><Phone className="w-3 h-3" />{b.mobile}</span>
                          <span className="flex items-center gap-1 text-xs text-muted"><MapPin className="w-3 h-3" />{b.area}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <p className="text-sm text-subtle text-center py-8">No borrowers found</p>
            )}
          </div>
        </div>
      )}

      {step === 2 && selectedBorrower && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-600/10 flex items-center justify-center"><User className="w-5 h-5 text-primary-600" /></div>
              <div>
                <p className="text-sm font-semibold text-heading">{selectedBorrower.name}</p>
                <p className="text-xs text-muted">{selectedBorrower.mobile} · {selectedBorrower.area}</p>
              </div>
            </div>
            <button onClick={() => { setSelectedBorrowerId(''); setStep(1); }} className="text-xs font-medium text-primary-600 hover:text-primary-700">Change</button>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-heading flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" /> Active Loans
            </h3>

            {loadingLoans ? (
              <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary-600" /></div>
            ) : loans.length === 0 ? (
              <p className="text-sm text-subtle text-center py-8">No active loans for this borrower</p>
            ) : (
              <div className="space-y-3">
                {loans.map(loan => (
                  <button
                    key={loan._id}
                    type="button"
                    onClick={() => { setSelectedLoanId(loan._id); autoFillAmount('emi_payment'); setStep(3); }}
                    className={`w-full p-5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      selectedLoanId === loan._id ? 'border-primary-500 bg-primary-500/5' : 'border-border hover:border-primary-500/30'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-primary-600">#{loan.loanId}</span>
                          <Badge variant="info">{loan.loanType}</Badge>
                          <Badge variant={loan.status === 'Overdue' ? 'danger' : 'success'}>{loan.status}</Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted">
                          <span>Principal: {fmt(loan.loanAmount)}</span>
                          <span>Payable: {fmt(loan.totalPayable)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-xs text-muted">Balance</p>
                          <p className="text-sm font-bold text-danger-600">{fmt(loan.balance)}</p>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {step === 3 && selectedBorrower && selectedLoan && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary-600/10 flex items-center justify-center"><User className="w-4 h-4 text-primary-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-heading">{selectedBorrower.name}</p>
                  <p className="text-xs text-muted">{selectedBorrower.mobile}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="info">#{selectedLoan.loanId}</Badge>
                <Badge variant="purple">{selectedLoan.loanType}</Badge>
                <span className="text-sm font-bold text-heading">Balance: {fmt(selectedLoan.balance)}</span>
              </div>
              <button type="button" onClick={() => setStep(2)} className="text-xs font-medium text-primary-600 hover:text-primary-700">Change Loan</button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-heading">Payment Type</h3>
                <div className="space-y-2">
                  {PAYMENT_TYPES.map(pt => (
                    <button
                      key={pt.value}
                      type="button"
                      onClick={() => autoFillAmount(pt.value)}
                      className={`w-full p-3 rounded-lg border-2 text-left transition-all cursor-pointer ${
                        paymentType === pt.value ? 'border-primary-500 bg-primary-500/5' : 'border-border hover:border-primary-500/30'
                      }`}
                    >
                      <p className={`text-sm font-semibold ${paymentType === pt.value ? 'text-primary-600' : 'text-heading'}`}>{pt.label}</p>
                      <p className="text-[11px] text-muted">{pt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-6 space-y-5">
                <h3 className="text-sm font-semibold text-heading">Payment Details</h3>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Amount <span className="text-danger-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">₹</span>
                    <input
                      type="number"
                      required
                      min="1"
                      max={selectedLoan.balance}
                      value={paymentAmount}
                      onChange={e => setPaymentAmount(e.target.value)}
                      className={`${inputClass} pl-8 text-lg font-bold`}
                      placeholder="500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Payment Method</label>
                  <div className="grid grid-cols-2 gap-2">
                    {PAYMENT_METHODS.map(pm => {
                      const Icon = pm.icon;
                      return (
                        <button
                          key={pm.value}
                          type="button"
                          onClick={() => setPaymentMethod(pm.value)}
                          className={`p-3 rounded-lg border-2 text-left transition-all cursor-pointer flex items-center gap-3 ${
                            paymentMethod === pm.value ? 'border-primary-500 bg-primary-500/5' : 'border-border hover:border-primary-500/30'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${paymentMethod === pm.value ? 'text-primary-600' : 'text-muted'}`} />
                          <span className={`text-sm font-medium ${paymentMethod === pm.value ? 'text-primary-600' : 'text-heading'}`}>{pm.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Payment Date</label>
                  <input type="date" value={paymentDate} onChange={e => setPaymentDate(e.target.value)} className={inputClass} />
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-6 space-y-5">
                <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
                  <MapPinned className="w-4 h-4 text-primary-600" /> Field Collection <span className="text-xs text-muted font-normal">(Optional)</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-heading">Collector Name</label>
                    <div className="relative">
                      <UserCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input type="text" value={collectorName} onChange={e => setCollectorName(e.target.value)} className={`${inputClass} pl-11`} placeholder="e.g. Ravi" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-heading">Collection Area</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                      <input type="text" value={collectionArea} onChange={e => setCollectionArea(e.target.value)} className={`${inputClass} pl-11`} placeholder="e.g. T. Nagar" />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Notes</label>
                  <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} className={`${inputClass} resize-none`} placeholder="Optional remarks..." />
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="sticky top-20 space-y-6">
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="px-6 py-4 bg-primary-600">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <IndianRupee className="w-4 h-4" /> Payment Preview
                    </h3>
                  </div>
                  <div className="p-6">
                    {paymentPreview ? (
                      <div className="space-y-4">
                        <div className="flex justify-between text-sm py-2 border-b border-border">
                          <span className="text-muted">Payment Amount</span>
                          <span className="font-bold text-success-600">+{fmt(paymentPreview.amount)}</span>
                        </div>
                        <div className="flex justify-between text-sm py-2 border-b border-border">
                          <span className="text-muted">Previous Paid</span>
                          <span className="font-medium text-heading">{fmt(selectedLoan.totalPaid || 0)}</span>
                        </div>
                        <div className="flex justify-between text-sm py-2 border-b border-border">
                          <span className="text-muted">New Total Paid</span>
                          <span className="font-bold text-heading">{fmt(paymentPreview.newTotalPaid)}</span>
                        </div>
                        <div className="flex justify-between text-sm py-2 border-b border-border">
                          <span className="text-muted">Updated Balance</span>
                          <span className={`font-bold ${paymentPreview.updatedBalance === 0 ? 'text-success-600' : 'text-danger-600'}`}>
                            {fmt(paymentPreview.updatedBalance)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm py-2 border-b border-border">
                          <span className="text-muted">Loan Status</span>
                          <Badge variant={paymentPreview.loanCompleted ? 'success' : 'info'}>{paymentPreview.loanStatus}</Badge>
                        </div>

                        {paymentPreview.loanCompleted && (
                          <div className="mt-2 p-3 bg-success-500/10 border border-success-500/20 rounded-lg text-center">
                            <CheckCircle2 className="w-6 h-6 text-success-600 mx-auto mb-1" />
                            <p className="text-sm font-bold text-success-600">Loan will be completed!</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <IndianRupee className="w-8 h-8 text-muted mx-auto mb-2" />
                        <p className="text-sm text-subtle">Enter amount to see preview</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl px-6 py-4 flex items-center justify-between">
            <button type="button" onClick={() => setStep(2)} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <div className="flex items-center gap-3">
              <Link to="/payments" className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors">Cancel</Link>
              <button
                type="submit"
                disabled={!paymentPreview || submitting}
                className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Record Payment
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
