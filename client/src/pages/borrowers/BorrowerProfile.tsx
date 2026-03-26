import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Edit, Trash2, MapPin, Phone, User as UserIcon, FileText, Download, UploadCloud,
  Plus, Briefcase, CreditCard, Shield, Clock, Loader2
} from 'lucide-react';
import { Badge, ConfirmDialog } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

function fmt(v: number) { return `₹${v.toLocaleString('en-IN')}`; }

type TabId = 'overview' | 'documents' | 'loans' | 'payments';

export default function BorrowerProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  
  const [b, setBorrower] = useState<any>(null);
  const [loans, setLoans] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      try {
        setLoading(true);
        // Sequential or parallel (parallel is better)
        const [borrowerRes, loansRes, paymentsRes] = await Promise.all([
          apiClient.get(API.BORROWERS.BY_ID(id)),
          apiClient.get(API.LOANS.LIST, { params: { borrowerId: id } }),
          apiClient.get(API.PAYMENTS.LIST, { params: { borrowerId: id } }),
        ]);
        
        setBorrower(borrowerRes.data);
        setLoans(loansRes.data);
        setPayments(paymentsRes.data);
      } catch (error) {
        console.error('Failed to fetch borrower data:', error);
        toast.error('Failed to load borrower profile.');
        navigate('/borrowers');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id, navigate, toast]);

  const handleDelete = async () => {
    try {
      await apiClient.delete(API.BORROWERS.DELETE(id!));
      toast.success('Borrower deleted successfully.');
      navigate('/borrowers');
    } catch (error) {
      toast.error('Failed to delete borrower.');
      console.error(error);
    } finally {
      setShowDelete(false);
    }
  };

  const stats = useMemo(() => {
    const activeLoans = loans.filter(l => l.status !== 'Closed').length;
    const totalBorrowed = loans.reduce((sum, l) => sum + (l.loanAmount || 0), 0);
    const totalPaid = loans.reduce((sum, l) => sum + (l.totalPaid || 0), 0);
    const pendingAmount = loans.reduce((sum, l) => sum + (l.balance || 0), 0);
    return { activeLoans, totalBorrowed, totalPaid, pendingAmount };
  }, [loans]);

  if (loading || !b) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  const riskVariant = b.riskLevel === 'Low' ? 'success' : b.riskLevel === 'Medium' ? 'warning' : 'danger';

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'documents', label: 'Documents' },
    { id: 'loans', label: 'Loans' },
    { id: 'payments', label: 'Payment History' },
  ];

  const addressStr = `${b.area || ''}, ${b.city || ''}, ${b.state || ''}`.replace(/^, | , $/g, '') || 'N/A';
  const createdAtDate = b.createdAt ? new Date(b.createdAt) : new Date();
  const dobDate = b.dob ? new Date(b.dob) : null;
  
  const docsObject = b.documents || {};
  const docList = [
    { id: 'aadhaarFront', type: 'Aadhaar Front', hasFile: !!docsObject.aadhaarFront },
    { id: 'aadhaarBack', type: 'Aadhaar Back', hasFile: !!docsObject.aadhaarBack },
    { id: 'panCard', type: 'PAN Card', hasFile: !!docsObject.panCard },
    { id: 'borrowerPhoto', type: 'Borrower Photo', hasFile: !!docsObject.borrowerPhoto },
    { id: 'agreement', type: 'Agreement', hasFile: !!docsObject.agreement },
    { id: 'others', type: 'Others', hasFile: !!docsObject.others },
  ];

  return (
    <div className="space-y-6">
      {/* Top Actions */}
      <div className="flex items-center justify-between">
        <Link to="/borrowers" className="flex items-center gap-2 text-sm font-medium text-subtle hover:text-heading transition-colors cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Borrowers
        </Link>
        <div className="flex items-center gap-3">
          <Link to={`/borrowers/${b._id}/edit`} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2 cursor-pointer">
            <Edit className="w-4 h-4 text-muted" /> Edit
          </Link>
          <button onClick={() => setShowDelete(true)} className="px-4 py-2 bg-danger-500/10 text-danger-600 text-sm font-medium rounded-lg hover:bg-danger-500/20 transition-colors flex items-center gap-2 cursor-pointer">
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      </div>

      {/* Profile Header */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-20 h-20 rounded-full bg-primary-600/10 flex items-center justify-center border border-primary-500/20 shrink-0">
            <UserIcon className="w-8 h-8 text-primary-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1 flex-wrap">
              <h1 className="text-2xl font-bold text-heading">{b.fullName}</h1>
              <Badge variant={b.status === 'Active' ? 'success' : 'default'}>{b.status || 'Active'}</Badge>
              <Badge variant={riskVariant}>{b.riskLevel || 'Low'} Risk</Badge>
            </div>
            <p className="text-xs text-muted mb-3">{b.code} &middot; {b.borrowerType || 'Individual'} &middot; Member since {createdAtDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-2 gap-x-6">
              <div className="flex items-center gap-2 text-sm text-subtle"><Phone className="w-4 h-4 text-muted" /> {b.mobile}</div>
              {b.altMobile && <div className="flex items-center gap-2 text-sm text-subtle"><Phone className="w-4 h-4 text-muted" /> {b.altMobile} <span className="text-[10px] text-muted">(Alt)</span></div>}
              <div className="flex items-center gap-2 text-sm text-subtle"><MapPin className="w-4 h-4 text-muted" /> {addressStr}</div>
              {b.occupation && <div className="flex items-center gap-2 text-sm text-subtle"><Briefcase className="w-4 h-4 text-muted" /> {b.occupation}</div>}
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
          <div className="text-center">
            <p className="text-xs text-muted mb-1">Active Loans</p>
            <p className="text-xl font-bold text-heading">{stats.activeLoans}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted mb-1">Total Borrowed</p>
            <p className="text-xl font-bold text-heading">{fmt(stats.totalBorrowed)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted mb-1">Total Paid</p>
            <p className="text-xl font-bold text-success-600">{fmt(stats.totalPaid)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted mb-1">Pending Balance</p>
            <p className={`text-xl font-bold ${stats.pendingAmount > 0 ? 'text-danger-600' : 'text-success-600'}`}>{fmt(stats.pendingAmount)}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-semibold transition-colors relative cursor-pointer whitespace-nowrap ${
                activeTab === tab.id ? 'text-primary-600' : 'text-subtle hover:text-heading'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-primary-600 rounded-t-full" />}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="text-sm font-semibold text-heading mb-4 flex items-center gap-2"><UserIcon className="w-4 h-4 text-primary-600" /> Personal Info</h3>
            <div className="space-y-3">
              {[
                { label: 'Full Name', value: b.fullName || '—' },
                { label: 'Gender', value: b.gender || '—' },
                { label: 'Date of Birth', value: dobDate ? dobDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—' },
                { label: 'Occupation', value: b.occupation || '—' },
                { label: 'Monthly Income', value: b.monthlyIncome ? fmt(b.monthlyIncome) : '—' },
              ].map(item => (
                <div key={item.label} className="flex justify-between text-sm">
                  <span className="text-muted">{item.label}</span>
                  <span className="font-medium text-heading">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="text-sm font-semibold text-heading mb-4 flex items-center gap-2"><MapPin className="w-4 h-4 text-primary-600" /> Address</h3>
            <div className="space-y-3">
              <div className="text-sm text-heading font-medium">{b.line1 || '—'}</div>
              {b.line2 && <div className="text-sm text-heading">{b.line2}</div>}
              <div className="text-sm text-subtle">{b.area}, {b.city}</div>
              <div className="text-sm text-subtle">{b.district}, {b.state} — {b.pincode}</div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="text-sm font-semibold text-heading mb-4 flex items-center gap-2"><CreditCard className="w-4 h-4 text-primary-600" /> Identity Proof</h3>
            <div className="space-y-3">
              {[
                { label: 'Aadhaar (Last 4)', value: b.aadhaar ? `**** **** ${b.aadhaar.slice(-4)}` : '—' },
                { label: 'PAN', value: b.pan || '—' },
                { label: 'Voter ID', value: b.voterId || '—' },
                { label: 'Driving License', value: b.drivingLicense || '—' },
              ].map(item => (
                <div key={item.label} className="flex justify-between text-sm">
                  <span className="text-muted">{item.label}</span>
                  <span className={`font-medium ${item.value === '—' ? 'text-muted' : 'text-heading'}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="text-sm font-semibold text-heading mb-4 flex items-center gap-2"><Clock className="w-4 h-4 text-primary-600" /> Audit Trail</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Registered By</span>
                <span className="font-medium text-primary-600">{b.createdBy?.name || 'Admin'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Registration Date</span>
                <span className="font-medium text-heading">
                  {new Date(b.createdAt).toLocaleString('en-IN', { 
                    day: '2-digit', month: 'short', year: 'numeric', 
                    hour: '2-digit', minute: '2-digit' 
                  })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Last Updated</span>
                <span className="font-medium text-heading">
                  {new Date(b.updatedAt || b.createdAt).toLocaleDateString('en-IN', { 
                    day: '2-digit', month: 'short', year: 'numeric' 
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 lg:col-span-2">
            <h3 className="text-sm font-semibold text-heading mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-primary-600" /> Reference & Risk Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Reference Person</span>
                  <span className="font-medium text-heading">{b.refName || '—'}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Ref. Mobile</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-heading">{b.refMobile || '—'}</span>
                    <button className="p-1 hover:bg-surface rounded text-primary-600"><Phone className="w-3 h-3" /></button>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Relationship</span>
                  <span className="font-medium text-heading">{b.relationship || '—'}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Borrower Type</span>
                  <span className="font-medium text-heading">{b.borrowerType || '—'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Prev. Loan History</span>
                  <Badge variant={b.previousLoanHistory === 'Yes' ? 'info' : 'default'}>{b.previousLoanHistory || 'No'}</Badge>
                </div>
                <div className="flex justify-between text-sm items-center">
                  <span className="text-muted">System Risk Score</span>
                  <Badge variant={riskVariant}>{b.riskLevel || 'Low'}</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {docList.map((doc) => (
              <div key={doc.id} className={`border rounded-xl p-4 flex flex-col items-center justify-center text-center gap-3 transition-colors ${doc.hasFile ? 'border-success-500/30 bg-success-500/[0.02]' : 'border-border border-dashed'}`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${doc.hasFile ? 'bg-success-500/10' : 'bg-surface'}`}>
                  <FileText className={`w-5 h-5 ${doc.hasFile ? 'text-success-600' : 'text-muted'}`} />
                </div>
                <h3 className="text-sm font-semibold text-heading">{doc.type}</h3>
                {doc.hasFile ? (
                  <button className="text-xs font-semibold text-primary-600 flex items-center gap-1 hover:text-primary-700 cursor-pointer">
                    <Download className="w-3 h-3" /> Download
                  </button>
                ) : (
                  <button className="text-xs font-semibold text-subtle flex items-center gap-1 hover:text-heading cursor-pointer">
                    <UploadCloud className="w-3 h-3" /> Upload
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loans Tab */}
      {activeTab === 'loans' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          {loans.length === 0 ? (
            <div className="p-10 text-center text-muted text-sm">No loans found for this borrower.</div>
          ) : (
            <div className="divide-y divide-border">
              {loans.map(loan => (
                <div key={loan._id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface/30 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <Link to={`/loans/${loan._id}`} className="text-base font-bold text-primary-600 hover:text-primary-700 cursor-pointer">#{loan.loanId}</Link>
                      <Badge variant={loan.status === 'Closed' ? 'success' : loan.status === 'Overdue' ? 'danger' : 'info'}>{loan.status}</Badge>
                      <span className="text-xs font-medium text-subtle bg-surface px-2 py-0.5 rounded uppercase tracking-wider">{loan.loanType}</span>
                    </div>
                    <p className="text-sm text-subtle">Principal: {fmt(loan.loanAmount)} &middot; Disbursed {new Date(loan.disbursementDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-muted mb-0.5">Outstanding Balance</p>
                    <p className={`text-lg font-bold ${loan.balance > 0 ? 'text-heading' : 'text-success-600'}`}>{fmt(loan.balance)}</p>
                  </div>
                  <Link to={`/loans/${loan._id}`} className="px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-surface transition-colors text-center cursor-pointer">
                    View Plan
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          {payments.length === 0 ? (
            <div className="p-10 text-center text-muted text-sm">No payments recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface/50">
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Loan ID</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Type</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-center">Method</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-surface/30 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-heading">
                        {new Date(p.paymentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4">
                        <Link to={`/loans/${p.loan?._id}`} className="text-sm font-bold text-primary-600 hover:text-primary-700 cursor-pointer">#{p.loan?.loanId}</Link>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant="purple">{p.paymentType?.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant="info">{p.paymentMethod}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-success-600">+{fmt(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Borrower"
        message={`Are you sure you want to delete ${b.fullName}? This will deactivate the borrower and all associated data. This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
