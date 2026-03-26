import { useState, useMemo, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Save, User, Banknote, Percent, CalendarDays,
  Wallet, Calculator, Check, Phone, MapPin, Shield, Clock,
  IndianRupee, AlertTriangle, Loader2
} from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import { Badge } from '../../components/ui';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

// ─── Constants ───

const STEPS = [
  { id: 1, label: 'Borrower', icon: User },
  { id: 2, label: 'Loan Type', icon: Banknote },
  { id: 3, label: 'Interest', icon: Percent },
  { id: 4, label: 'Collection', icon: CalendarDays },
  { id: 5, label: 'Disbursement', icon: Wallet },
  { id: 6, label: 'Summary', icon: Calculator },
];

const LOAN_TYPES = [
  { value: 'hand_loan', label: 'Hand Loan', desc: 'Simple interest, lump sum return' },
  { value: 'daily_collection', label: 'Daily Collection', desc: 'Meter vatti — daily fixed collection' },
  { value: 'weekly_collection', label: 'Weekly Collection', desc: 'Sunday/Monday collection cycle' },
  { value: 'monthly_interest', label: 'Monthly Interest', desc: 'Monthly % on principal (Kandu vatti)' },
  { value: 'short_term', label: 'Short-Term Loan', desc: '30/60/90 day fixed period' },
  { value: 'bullet_loan', label: 'Bullet Loan', desc: 'Interest monthly, principal at end' },
];

const INTEREST_METHODS = [
  { value: 'meter_daily', label: 'Meter Interest (Daily)', desc: '₹ per ₹10,000 per day' },
  { value: 'flat', label: 'Flat Interest', desc: 'One-time % on principal' },
  { value: 'monthly', label: 'Monthly Interest', desc: '% per month on principal' },
  { value: 'weekly', label: 'Weekly Interest', desc: '₹ per week fixed' },
  { value: 'advance', label: 'Advance Interest', desc: 'Deducted before giving cash' },
];

const DURATION_TYPES = ['Days', 'Weeks', 'Months'];
const COLLECTION_TYPES = ['Daily Collection', 'Weekly Collection', 'Monthly Collection', 'End Payment'];
const COLLECTION_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const PAYMENT_MODES = ['Cash', 'UPI', 'Bank Transfer', 'Cheque'];
const COLLATERAL_TYPES = ['None', 'Gold', 'Bike RC', 'Property Document', 'Cheque', 'Other'];
const LOAN_CATEGORIES = ['Trusted Customer', 'New Customer', 'Risk Customer'];

interface Borrower {
  _id: string;
  fullName: string;
  mobile: string;
  area: string;
  code: string;
}

function fmt(v: number) { return `₹${v.toLocaleString('en-IN')}`; }

export default function LoanForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [isFetching, setIsFetching] = useState(false);

  // Step 1 — Borrower
  const [borrowerId, setBorrowerId] = useState('');
  const [borrowerSearch, setBorrowerSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  // Step 2 — Loan Type
  const [loanType, setLoanType] = useState('daily_collection');
  const [loanAmount, setLoanAmount] = useState('');

  // Step 3 — Interest
  const [interestMethod, setInterestMethod] = useState('meter_daily');
  const [interestRate, setInterestRate] = useState('');
  const [interestStartDate, setInterestStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [durationType, setDurationType] = useState('Days');
  const [durationValue, setDurationValue] = useState('');
  const [advanceAmount, setAdvanceAmount] = useState('');

  // Step 4 — Collection
  const [collectionType, setCollectionType] = useState('Daily Collection');
  const [collectionDay, setCollectionDay] = useState('Monday');
  const [collectionStartDate, setCollectionStartDate] = useState(new Date().toISOString().split('T')[0]);

  // Step 5 — Disbursement
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [disbursementDate, setDisbursementDate] = useState(new Date().toISOString().split('T')[0]);
  const [givenBy, setGivenBy] = useState('Admin');
  const [location, setLocation] = useState('');
  const [collateral, setCollateral] = useState('None');
  const [guarantorName, setGuarantorName] = useState('');
  const [guarantorPhone, setGuarantorPhone] = useState('');
  const [loanCategory, setLoanCategory] = useState('New Customer');
  const [notes, setNotes] = useState('');

  const [isLoadingBorrowers, setIsLoadingBorrowers] = useState(false);
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const fetchLoan = async () => {
        try {
          setIsFetching(true);
          const res = await apiClient.get(API.LOANS.BY_ID(id));
          const l = res.data;
          setBorrowerId(l.borrower?._id || '');
          setBorrowerSearch(l.borrower?.fullName || '');
          setLoanType(l.loanType);
          setLoanAmount(String(l.loanAmount));
          setInterestMethod(l.interestMethod);
          setInterestRate(String(l.interestRate));
          setInterestStartDate(l.interestStartDate?.split('T')[0] || '');
          setDurationType(l.durationType);
          setDurationValue(String(l.durationValue));
          setAdvanceAmount(String(l.advanceAmount || '0'));
          setCollectionType(l.collectionType);
          setCollectionDay(l.collectionDay);
          setCollectionStartDate(l.collectionStartDate?.split('T')[0] || '');
          setPaymentMode(l.paymentMode);
          setDisbursementDate(l.disbursementDate?.split('T')[0] || '');
          setGivenBy(l.givenBy);
          setLocation(l.location);
          setCollateral(l.collateral);
          setGuarantorName(l.guarantorName);
          setGuarantorPhone(l.guarantorPhone);
          setLoanCategory(l.loanCategory);
          setNotes(l.notes);
        } catch (error) {
          toast.error('Failed to fetch loan details');
          console.error(error);
        } finally {
          setIsFetching(false);
        }
      };
      fetchLoan();
    }
  }, [id, isEdit]);

  useEffect(() => {
    if (borrowerSearch.length >= 2 && !isFetching) {
      const timer = setTimeout(async () => {
        setIsLoadingBorrowers(true);
        try {
          const res = await apiClient.get(`${API.BORROWERS.LIST}?search=${borrowerSearch}`);
          setBorrowers(res.data);
        } catch (error) {
          console.error('Failed to fetch borrowers', error);
        } finally {
          setIsLoadingBorrowers(false);
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [borrowerSearch, isFetching]);

  const validateStep = (stepNum: number) => {
    const newErrors: Record<string, string> = {};

    if (stepNum === 1) {
      if (!borrowerId) newErrors.borrower = 'Please search and select a borrower';
    }

    if (stepNum === 2) {
      if (!loanAmount || isNaN(parseFloat(loanAmount)) || parseFloat(loanAmount) <= 0) {
        newErrors.loanAmount = 'Please enter a valid loan amount';
      }
    }

    if (stepNum === 3) {
      if (!interestRate || isNaN(parseFloat(interestRate)) || parseFloat(interestRate) < 0) {
        newErrors.interestRate = 'Valid interest rate is required';
      }
      if (!durationValue || isNaN(parseInt(durationValue)) || parseInt(durationValue) <= 0) {
        newErrors.durationValue = 'Duration is required';
      }
    }

    if (stepNum === 4) {
      if (!collectionStartDate) newErrors.collectionStartDate = 'Collection start date is required';
    }

    if (stepNum === 5) {
      if (!location.trim()) newErrors.location = 'Location is required';
      if (guarantorPhone && !/^\d{10}$/.test(guarantorPhone)) {
        newErrors.guarantorPhone = 'Invalid phone (10 digits)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const selectedBorrower = borrowers.find(b => b._id === borrowerId);

  // ─── Calculation ───
  const calculation = useMemo(() => {
    const amount = parseFloat(loanAmount) || 0;
    const rate = parseFloat(interestRate) || 0;
    const duration = parseInt(durationValue) || 0;
    const advance = parseFloat(advanceAmount) || 0;
    if (amount <= 0) return null;

    let totalInterest = 0;
    let totalPayable = 0;
    let dailyAmount = 0;
    let weeklyAmount = 0;
    let monthlyAmount = 0;
    let actualCashGiven = amount - advance;
    let endDate = '';

    switch (interestMethod) {
      case 'meter_daily': {
        // rate = ₹ per ₹10,000 per day
        const days = durationType === 'Days' ? duration : durationType === 'Weeks' ? duration * 7 : duration * 30;
        dailyAmount = (amount / 10000) * rate;
        totalInterest = dailyAmount * days;
        totalPayable = amount + totalInterest;
        endDate = addDays(interestStartDate, days);
        break;
      }
      case 'flat': {
        totalInterest = amount * (rate / 100);
        totalPayable = amount + totalInterest;
        const days = durationType === 'Days' ? duration : durationType === 'Weeks' ? duration * 7 : duration * 30;
        endDate = addDays(interestStartDate, days);
        break;
      }
      case 'monthly': {
        const months = durationType === 'Months' ? duration : durationType === 'Weeks' ? Math.ceil(duration / 4) : Math.ceil(duration / 30);
        monthlyAmount = amount * (rate / 100);
        totalInterest = monthlyAmount * months;
        totalPayable = amount + totalInterest;
        endDate = addDays(interestStartDate, months * 30);
        break;
      }
      case 'weekly': {
        // rate = ₹ per week
        const weeks = durationType === 'Weeks' ? duration : durationType === 'Days' ? Math.ceil(duration / 7) : duration * 4;
        weeklyAmount = rate;
        totalInterest = rate * weeks;
        totalPayable = amount + totalInterest;
        endDate = addDays(interestStartDate, weeks * 7);
        break;
      }
      case 'advance': {
        totalInterest = amount * (rate / 100);
        actualCashGiven = amount - totalInterest;
        totalPayable = amount;
        const days = durationType === 'Days' ? duration : durationType === 'Weeks' ? duration * 7 : duration * 30;
        endDate = addDays(interestStartDate, days);
        break;
      }
    }

    if (advance > 0 && interestMethod !== 'advance') {
      actualCashGiven = amount - advance;
    }

    // Collection amounts
    if (collectionType === 'Daily Collection' && duration > 0) {
      const days = durationType === 'Days' ? duration : durationType === 'Weeks' ? duration * 7 : duration * 30;
      dailyAmount = dailyAmount || totalPayable / days;
    }
    if (collectionType === 'Weekly Collection' && duration > 0) {
      const weeks = durationType === 'Weeks' ? duration : durationType === 'Days' ? Math.ceil(duration / 7) : duration * 4;
      weeklyAmount = weeklyAmount || totalPayable / weeks;
    }

    const profit = totalInterest - (advance > 0 && interestMethod !== 'advance' ? 0 : 0);

    return { totalInterest, totalPayable, dailyAmount, weeklyAmount, monthlyAmount, actualCashGiven, endDate, profit, advance };
  }, [loanAmount, interestRate, interestMethod, durationValue, durationType, advanceAmount, interestStartDate, collectionType]);

  function addDays(dateStr: string, days: number): string {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(step)) return;
    if (!borrowerId || !loanAmount || !calculation) {
      toast.error('Please complete all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        borrowerId,
        loanType,
        loanAmount: parseFloat(loanAmount),
        interestMethod,
        interestRate: parseFloat(interestRate),
        interestStartDate,
        durationType,
        durationValue: parseInt(durationValue),
        advanceAmount: parseFloat(advanceAmount) || 0,
        collectionType,
        collectionDay,
        collectionStartDate,
        paymentMode,
        disbursementDate,
        givenBy,
        location,
        collateral,
        guarantorName,
        guarantorPhone,
        loanCategory,
        notes,
        // Calculated values
        totalInterest: calculation.totalInterest,
        totalPayable: calculation.totalPayable,
        actualCashGiven: calculation.actualCashGiven,
        endDate: calculation.endDate,
        dailyAmount: calculation.dailyAmount,
        weeklyAmount: calculation.weeklyAmount,
        monthlyAmount: calculation.monthlyAmount,
      };

      if (isEdit) {
        await apiClient.patch(API.LOANS.UPDATE(id!), payload);
        toast.success('Loan updated successfully!');
      } else {
        await apiClient.post(API.LOANS.CREATE, payload);
        toast.success('Loan created successfully!');
      }
      navigate(`/loans/${id || ''}`);
    } catch (error: any) {
      console.error('Failed to save loan', error);
      toast.error(error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} loan`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(s => Math.min(s + 1, 6));
    }
  };
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const inputClass = 'w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors';

  const riskColors: Record<string, string> = { Low: 'success', Medium: 'warning', High: 'danger' };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/loans" className="p-2 border border-border rounded-lg hover:bg-surface transition-colors cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-muted" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-heading">Create New Loan</h1>
          <p className="text-sm text-subtle mt-1">Tamil Nadu style lending — Step {step} of 6</p>
        </div>
      </div>

      {/* Stepper */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center justify-between">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const isActive = step === s.id;
            const isDone = step > s.id;
            return (
              <div key={s.id} className="flex items-center flex-1">
                <button type="button" onClick={() => setStep(s.id)} className={`flex items-center gap-2 cursor-pointer transition-all ${isActive ? 'text-primary-600' : isDone ? 'text-success-600' : 'text-muted'}`}>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${isActive ? 'border-primary-500 bg-primary-500/10' : isDone ? 'border-success-500 bg-success-500/10' : 'border-border bg-surface'}`}>
                    {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className="text-xs font-semibold hidden lg:block">{s.label}</span>
                </button>
                {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 rounded-full ${isDone ? 'bg-success-500' : 'bg-border'}`} />}
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* ─── Step 1: Borrower ─── */}
        {step === 1 && (
          <div className="bg-card border border-border rounded-xl p-6 space-y-6">
            <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2">
              <User className="w-5 h-5 text-primary-600" /> Select Borrower
            </h3>

            {selectedBorrower ? (
              <div className="border border-primary-500/20 bg-primary-500/5 rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-full bg-primary-600/10 flex items-center justify-center border border-primary-500/20">
                      <User className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-heading">{selectedBorrower.fullName}</h4>
                      <div className="grid grid-cols-2 gap-x-8 gap-y-1 mt-2">
                        <div className="flex items-center gap-2 text-sm text-subtle"><Phone className="w-3.5 h-3.5 text-muted" />{selectedBorrower.mobile}</div>
                        <div className="flex items-center gap-2 text-sm text-subtle"><MapPin className="w-3.5 h-3.5 text-muted" />{selectedBorrower.area}</div>
                        <div className="flex items-center gap-2 text-sm text-subtle"><Shield className="w-3.5 h-3.5 text-muted" />Code: {selectedBorrower.code}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => { setBorrowerId(''); setBorrowerSearch(''); setBorrowers([]); }} className="text-xs font-medium text-primary-600 hover:text-primary-700 cursor-pointer">Change</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search borrower by name or mobile..."
                    value={borrowerSearch}
                    onChange={(e) => { 
                      setBorrowerSearch(e.target.value); 
                      setShowDropdown(true); 
                      setErrors(prev => ({ ...prev, borrower: '' }));
                    }}
                    onFocus={() => setShowDropdown(true)}
                    className={`${inputClass} ${errors.borrower ? 'border-danger-500 ring-danger-500/20' : ''}`}
                  />
                  {isLoadingBorrowers && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Loader2 className="w-4 h-4 text-primary-500 animate-spin" />
                    </div>
                  )}
                </div>
                {errors.borrower && <p className="text-[11px] text-danger-600 mt-1 font-medium ml-1">{errors.borrower}</p>}
                {showDropdown && borrowerSearch.length >= 2 && (
                  <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {borrowers.length === 0 && !isLoadingBorrowers ? (
                      <div className="px-4 py-3 text-sm text-subtle">No borrowers found</div>
                    ) : (
                      borrowers.map(b => (
                        <button key={b._id} type="button" onClick={() => { setBorrowerId(b._id); setBorrowerSearch(''); setShowDropdown(false); setErrors(prev => ({ ...prev, borrower: '' })); }}
                          className="w-full px-4 py-3 text-left hover:bg-surface/50 transition-colors border-b border-border last:border-0 cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-heading">{b.fullName}</p>
                              <p className="text-xs text-muted">{b.mobile} · {b.area}</p>
                            </div>
                            <Badge variant="default">{b.code}</Badge>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ─── Step 2: Loan Type ─── */}
        {step === 2 && (
          <div className="bg-card border border-border rounded-xl p-6 space-y-6">
            <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2">
              <Banknote className="w-5 h-5 text-primary-600" /> Loan Type & Amount
            </h3>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-heading">Loan Amount <span className="text-danger-500">*</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">₹</span>
                <input type="number" required min="1000" value={loanAmount} 
                  onChange={e => { setLoanAmount(e.target.value); setErrors(prev => ({ ...prev, loanAmount: '' })); }} 
                  className={`${inputClass} pl-8 text-lg font-bold ${errors.loanAmount ? 'border-danger-500 ring-danger-500/20' : ''}`} placeholder="50,000" />
              </div>
              {errors.loanAmount && <p className="text-[11px] text-danger-600 mt-1 font-medium ml-1">{errors.loanAmount}</p>}
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-heading">Loan Type <span className="text-danger-500">*</span></label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {LOAN_TYPES.map(t => (
                  <button key={t.value} type="button" onClick={() => setLoanType(t.value)}
                    className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${loanType === t.value ? 'border-primary-500 bg-primary-500/5 ring-2 ring-primary-500/20' : 'border-border hover:border-primary-500/30'}`}>
                    <p className={`text-sm font-semibold ${loanType === t.value ? 'text-primary-600' : 'text-heading'}`}>{t.label}</p>
                    <p className="text-xs text-muted mt-0.5">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── Step 3: Interest ─── */}
        {step === 3 && (
          <div className="bg-card border border-border rounded-xl p-6 space-y-6">
            <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2">
              <Percent className="w-5 h-5 text-primary-600" /> Interest & Duration Setup
            </h3>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-heading">Interest Method <span className="text-danger-500">*</span></label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {INTEREST_METHODS.map(m => (
                  <button key={m.value} type="button" onClick={() => setInterestMethod(m.value)}
                    className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${interestMethod === m.value ? 'border-primary-500 bg-primary-500/5 ring-2 ring-primary-500/20' : 'border-border hover:border-primary-500/30'}`}>
                    <p className={`text-sm font-semibold ${interestMethod === m.value ? 'text-primary-600' : 'text-heading'}`}>{m.label}</p>
                    <p className="text-[11px] text-muted mt-0.5">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">
                  {interestMethod === 'meter_daily' ? 'Rate (₹ per ₹10,000/day)' : interestMethod === 'weekly' ? 'Weekly Amount (₹)' : 'Interest Rate (%)'} <span className="text-danger-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">
                    {interestMethod === 'meter_daily' || interestMethod === 'weekly' ? '₹' : '%'}
                  </span>
                  <input type="number" step="0.5" required value={interestRate} 
                    onChange={e => { setInterestRate(e.target.value); setErrors(prev => ({ ...prev, interestRate: '' })); }} 
                    className={`${inputClass} pl-8 ${errors.interestRate ? 'border-danger-500 ring-danger-500/20' : ''}`}
                    placeholder={interestMethod === 'meter_daily' ? 'e.g. 100' : interestMethod === 'weekly' ? 'e.g. 500' : 'e.g. 5'} />
                </div>
                {errors.interestRate && <p className="text-[11px] text-danger-600 mt-1 font-medium ml-1">{errors.interestRate}</p>}
                {interestMethod === 'meter_daily' && loanAmount && interestRate && (
                  <p className="text-xs text-primary-600 font-medium">Daily interest: {fmt((parseFloat(loanAmount) / 10000) * parseFloat(interestRate))}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Interest Start Date</label>
                <input type="date" value={interestStartDate} onChange={e => setInterestStartDate(e.target.value)} className={inputClass} />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Duration Type <span className="text-danger-500">*</span></label>
                <div className="flex items-center gap-2">
                  {DURATION_TYPES.map(dt => (
                    <button key={dt} type="button" onClick={() => setDurationType(dt)}
                      className={`px-4 py-2.5 rounded-lg border-2 text-sm font-medium transition-all cursor-pointer ${durationType === dt ? 'border-primary-500 bg-primary-500/5 text-primary-600' : 'border-border text-subtle hover:border-primary-500/30'}`}>
                      {dt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Duration Value <span className="text-danger-500">*</span></label>
                <input type="number" required min="1" value={durationValue} 
                  onChange={e => { setDurationValue(e.target.value); setErrors(prev => ({ ...prev, durationValue: '' })); }} 
                  className={`${inputClass} ${errors.durationValue ? 'border-danger-500 ring-danger-500/20' : ''}`}
                  placeholder={`e.g. ${durationType === 'Days' ? '60' : durationType === 'Weeks' ? '25' : '6'}`} />
                {errors.durationValue && <p className="text-[11px] text-danger-600 mt-1 font-medium ml-1">{errors.durationValue}</p>}
              </div>
            </div>

            {/* Advance Deduction */}
            <div className="border-t border-border pt-6 space-y-4">
              <h4 className="text-sm font-semibold text-heading flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-accent-600" /> Advance Deduction
                <span className="text-xs text-muted font-normal">(Common in TN lending)</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Advance Amount Deducted</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">₹</span>
                    <input type="number" value={advanceAmount} onChange={e => setAdvanceAmount(e.target.value)} className={`${inputClass} pl-8`} placeholder="e.g. 10,000" />
                  </div>
                </div>
                {(advanceAmount || interestMethod === 'advance') && calculation && (
                  <div className="flex items-center">
                    <div className="p-3 bg-accent-500/10 border border-accent-500/20 rounded-lg">
                      <p className="text-xs text-muted">Actual Cash Given to Borrower</p>
                      <p className="text-lg font-bold text-accent-600">{fmt(calculation.actualCashGiven)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─── Step 4: Collection ─── */}
        {step === 4 && (
          <div className="bg-card border border-border rounded-xl p-6 space-y-6">
            <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-primary-600" /> Collection Setup
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block text-sm font-medium text-heading">Collection Type <span className="text-danger-500">*</span></label>
                <div className="space-y-2">
                  {COLLECTION_TYPES.map(ct => (
                    <button key={ct} type="button" onClick={() => setCollectionType(ct)}
                      className={`w-full p-3 rounded-lg border-2 text-left text-sm font-medium transition-all cursor-pointer ${collectionType === ct ? 'border-primary-500 bg-primary-500/5 text-primary-600' : 'border-border text-subtle hover:border-primary-500/30'}`}>
                      {ct}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {collectionType === 'Weekly Collection' && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-heading">Collection Day</label>
                    <select value={collectionDay} onChange={e => setCollectionDay(e.target.value)} className={inputClass}>
                      {COLLECTION_DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Collection Start Date</label>
                  <input type="date" value={collectionStartDate} 
                    onChange={e => { setCollectionStartDate(e.target.value); setErrors(prev => ({ ...prev, collectionStartDate: '' })); }} 
                    className={`${inputClass} ${errors.collectionStartDate ? 'border-danger-500 ring-danger-500/20' : ''}`} />
                  {errors.collectionStartDate && <p className="text-[11px] text-danger-600 mt-1 font-medium ml-1">{errors.collectionStartDate}</p>}
                </div>

                {/* Collection amount preview */}
                {calculation && (
                  <div className="p-4 bg-primary-500/5 border border-primary-500/20 rounded-xl space-y-2">
                    <p className="text-xs font-semibold text-primary-600 uppercase tracking-wider">Collection Preview</p>
                    {calculation.dailyAmount > 0 && collectionType === 'Daily Collection' && (
                      <div className="flex justify-between text-sm"><span className="text-subtle">Daily Amount</span><span className="font-bold text-heading">{fmt(Math.round(calculation.dailyAmount))}</span></div>
                    )}
                    {calculation.weeklyAmount > 0 && collectionType === 'Weekly Collection' && (
                      <div className="flex justify-between text-sm"><span className="text-subtle">Weekly Amount</span><span className="font-bold text-heading">{fmt(Math.round(calculation.weeklyAmount))}</span></div>
                    )}
                    {calculation.monthlyAmount > 0 && collectionType === 'Monthly Collection' && (
                      <div className="flex justify-between text-sm"><span className="text-subtle">Monthly Amount</span><span className="font-bold text-heading">{fmt(Math.round(calculation.monthlyAmount))}</span></div>
                    )}
                    <div className="flex justify-between text-sm"><span className="text-subtle">End Date</span><span className="font-bold text-heading">{calculation.endDate || '—'}</span></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─── Step 5: Disbursement ─── */}
        {step === 5 && (
          <div className="bg-card border border-border rounded-xl p-6 space-y-6">
            <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary-600" /> Disbursement & Security
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Payment Mode <span className="text-danger-500">*</span></label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PAYMENT_MODES.map(pm => (
                    <button key={pm} type="button" onClick={() => setPaymentMode(pm)}
                      className={`px-4 py-2.5 rounded-lg border-2 text-sm font-medium transition-all cursor-pointer ${paymentMode === pm ? 'border-primary-500 bg-primary-500/5 text-primary-600' : 'border-border text-subtle hover:border-primary-500/30'}`}>
                      {pm}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Disbursement Date</label>
                <input type="date" value={disbursementDate} onChange={e => setDisbursementDate(e.target.value)} className={inputClass} />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Given By</label>
                <input type="text" value={givenBy} onChange={e => setGivenBy(e.target.value)} className={inputClass} placeholder="Admin name" />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Location</label>
                <input type="text" value={location} 
                  onChange={e => { setLocation(e.target.value); setErrors(prev => ({ ...prev, location: '' })); }} 
                  className={`${inputClass} ${errors.location ? 'border-danger-500 ring-danger-500/20' : ''}`} placeholder="e.g. Office / Field" />
                {errors.location && <p className="text-[11px] text-danger-600 mt-1 font-medium ml-1">{errors.location}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Collateral / Security</label>
                <select value={collateral} onChange={e => setCollateral(e.target.value)} className={inputClass}>
                  {COLLATERAL_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Loan Category</label>
                <div className="flex items-center gap-2">
                  {LOAN_CATEGORIES.map(lc => (
                    <button key={lc} type="button" onClick={() => setLoanCategory(lc)}
                      className={`px-3 py-2 rounded-lg border-2 text-xs font-medium transition-all cursor-pointer ${loanCategory === lc ? 'border-primary-500 bg-primary-500/5 text-primary-600' : 'border-border text-subtle hover:border-primary-500/30'}`}>
                      {lc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Guarantor Name</label>
                <input type="text" value={guarantorName} onChange={e => setGuarantorName(e.target.value)} className={inputClass} placeholder="Optional" />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-heading">Guarantor Phone</label>
                <input type="tel" maxLength={10} value={guarantorPhone} 
                  onChange={e => { setGuarantorPhone(e.target.value); setErrors(prev => ({ ...prev, guarantorPhone: '' })); }} 
                  className={`${inputClass} ${errors.guarantorPhone ? 'border-danger-500 ring-danger-500/20' : ''}`} placeholder="Optional" />
                {errors.guarantorPhone && <p className="text-[11px] text-danger-600 mt-1 font-medium ml-1">{errors.guarantorPhone}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-medium text-heading">Notes</label>
                <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} className={`${inputClass} resize-none`} placeholder="Any remarks about this loan..." />
              </div>
            </div>
          </div>
        )}

        {/* ─── Step 6: Summary ─── */}
        {step === 6 && (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2 mb-6">
                <Calculator className="w-5 h-5 text-primary-600" /> Loan Summary
              </h3>

              {/* Key Numbers */}
              {calculation && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="bg-primary-500/5 border border-primary-500/20 rounded-xl p-4 text-center">
                    <p className="text-xs text-muted mb-1">Loan Amount</p>
                    <p className="text-xl font-bold text-heading">{fmt(parseFloat(loanAmount) || 0)}</p>
                  </div>
                  <div className="bg-accent-500/5 border border-accent-500/20 rounded-xl p-4 text-center">
                    <p className="text-xs text-muted mb-1">Total Interest</p>
                    <p className="text-xl font-bold text-accent-600">{fmt(Math.round(calculation.totalInterest))}</p>
                  </div>
                  <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4 text-center">
                    <p className="text-xs text-muted mb-1">Total Payable</p>
                    <p className="text-xl font-bold text-blue-600">{fmt(Math.round(calculation.totalPayable))}</p>
                  </div>
                  <div className="bg-success-500/5 border border-success-500/20 rounded-xl p-4 text-center">
                    <p className="text-xs text-muted mb-1">Actual Cash Given</p>
                    <p className="text-xl font-bold text-success-600">{fmt(Math.round(calculation.actualCashGiven))}</p>
                  </div>
                </div>
              )}

              {/* Details Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-muted uppercase tracking-wider">Borrower</h4>
                  <div className="space-y-2">
                    {[
                      { label: 'Name', value: selectedBorrower?.fullName || '—' },
                      { label: 'Mobile', value: selectedBorrower?.mobile || '—' },
                      { label: 'Area', value: selectedBorrower?.area || '—' },
                    ].map(r => (
                      <div key={r.label} className="flex justify-between text-sm"><span className="text-muted">{r.label}</span><span className="font-medium text-heading">{r.value}</span></div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-muted uppercase tracking-wider">Loan Details</h4>
                  <div className="space-y-2">
                    {[
                      { label: 'Loan Type', value: LOAN_TYPES.find(t => t.value === loanType)?.label || '—' },
                      { label: 'Interest Method', value: INTEREST_METHODS.find(m => m.value === interestMethod)?.label || '—' },
                      { label: 'Rate', value: interestRate ? (interestMethod === 'meter_daily' ? `₹${interestRate}/₹10K/day` : interestMethod === 'weekly' ? `₹${interestRate}/week` : `${interestRate}%`) : '—' },
                      { label: 'Duration', value: durationValue ? `${durationValue} ${durationType}` : '—' },
                    ].map(r => (
                      <div key={r.label} className="flex justify-between text-sm"><span className="text-muted">{r.label}</span><span className="font-medium text-heading">{r.value}</span></div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-muted uppercase tracking-wider">Collection</h4>
                  <div className="space-y-2">
                    {[
                      { label: 'Collection Type', value: collectionType },
                      { label: 'Collection Day', value: collectionType === 'Weekly Collection' ? collectionDay : '—' },
                      { label: 'Start Date', value: collectionStartDate },
                      { label: 'End Date', value: calculation?.endDate || '—' },
                    ].map(r => (
                      <div key={r.label} className="flex justify-between text-sm"><span className="text-muted">{r.label}</span><span className="font-medium text-heading">{r.value}</span></div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-muted uppercase tracking-wider">Disbursement</h4>
                  <div className="space-y-2">
                    {[
                      { label: 'Payment Mode', value: paymentMode },
                      { label: 'Date', value: disbursementDate },
                      { label: 'Given By', value: givenBy || '—' },
                      { label: 'Collateral', value: collateral },
                      { label: 'Category', value: loanCategory },
                    ].map(r => (
                      <div key={r.label} className="flex justify-between text-sm"><span className="text-muted">{r.label}</span><span className="font-medium text-heading">{r.value}</span></div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Collection Schedule Preview */}
              {calculation && (
                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Collection Schedule</h4>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {calculation.dailyAmount > 0 && <div className="p-3 bg-surface rounded-lg"><p className="text-xs text-muted">Daily</p><p className="text-sm font-bold text-heading">{fmt(Math.round(calculation.dailyAmount))}</p></div>}
                    {calculation.weeklyAmount > 0 && <div className="p-3 bg-surface rounded-lg"><p className="text-xs text-muted">Weekly</p><p className="text-sm font-bold text-heading">{fmt(Math.round(calculation.weeklyAmount))}</p></div>}
                    {calculation.monthlyAmount > 0 && <div className="p-3 bg-surface rounded-lg"><p className="text-xs text-muted">Monthly</p><p className="text-sm font-bold text-heading">{fmt(Math.round(calculation.monthlyAmount))}</p></div>}
                    <div className="p-3 bg-success-500/5 border border-success-500/20 rounded-lg"><p className="text-xs text-muted">Profit</p><p className="text-sm font-bold text-success-600">{fmt(Math.round(calculation.totalInterest))}</p></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="bg-card border border-border rounded-xl px-6 py-4 flex items-center justify-between">
          <div>
            {step > 1 && (
              <button type="button" onClick={prevStep} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2 cursor-pointer">
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/loans" className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors cursor-pointer">Cancel</Link>
            {step < 6 ? (
              <button type="button" onClick={nextStep} className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isSubmitting ? (isEdit ? 'Saving...' : 'Creating...') : (isEdit ? 'Save Changes' : 'Create Loan')}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
