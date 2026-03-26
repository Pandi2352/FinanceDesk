import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Save, User, MapPin, CreditCard, Upload, Users, Check, Phone,
  Briefcase, Calendar, X, FileText,
} from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

interface BorrowerFormProps {
  mode: 'create' | 'edit';
}

const STEPS = [
  { id: 1, label: 'Basic Info', icon: User },
  { id: 2, label: 'Address', icon: MapPin },
  { id: 3, label: 'ID Proof', icon: CreditCard },
  { id: 4, label: 'Documents', icon: Upload },
  { id: 5, label: 'Reference', icon: Users },
];

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const BORROWER_TYPES = ['Individual', 'Business', 'Known Contact'];
const RISK_LEVELS = ['Low', 'Medium', 'High'];
const RELATIONSHIPS = ['Father', 'Mother', 'Spouse', 'Brother', 'Sister', 'Friend', 'Family', 'Colleague', 'Relative', 'Other'];

interface DocUpload {
  file: File | null;
  preview: string | null;
}

export default function BorrowerForm({ mode }: BorrowerFormProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const isEdit = mode === 'edit';

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form State
  const [basic, setBasic] = useState({
    fullName: '', mobile: '', altMobile: '', gender: '', dob: '', occupation: '', monthlyIncome: '',
  });
  const [address, setAddress] = useState({
    line1: '', line2: '', area: '', city: '', district: '', state: '', pincode: '',
  });
  const [idProof, setIdProof] = useState({
    aadhaar: '', pan: '', voterId: '', drivingLicense: '',
  });
  const [documents, setDocuments] = useState<Record<string, DocUpload>>({
    aadhaarFront: { file: null, preview: null },
    aadhaarBack: { file: null, preview: null },
    panCard: { file: null, preview: null },
    borrowerPhoto: { file: null, preview: null },
    agreement: { file: null, preview: null },
    others: { file: null, preview: null },
  });
  const [reference, setReference] = useState({
    refName: '', refMobile: '', relationship: '', borrowerType: 'Individual', previousLoanHistory: 'No', riskLevel: 'Low', status: 'Active'
  });

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (isEdit && id) {
      async function fetchBorrower() {
        try {
          const res = await apiClient.get(API.BORROWERS.BY_ID(id!));
          const data = res.data;
          setBasic({
            fullName: data.fullName || '',
            mobile: data.mobile || '',
            altMobile: data.altMobile || '',
            gender: data.gender || '',
            dob: data.dob ? new Date(data.dob).toISOString().split('T')[0] : '',
            occupation: data.occupation || '',
            monthlyIncome: data.monthlyIncome ? String(data.monthlyIncome) : '',
          });
          setAddress({
            line1: data.line1 || '', line2: data.line2 || '', area: data.area || '',
            city: data.city || '', district: data.district || '', state: data.state || '', pincode: data.pincode || '',
          });
          setIdProof({
            aadhaar: data.aadhaar || '', pan: data.pan || '', voterId: data.voterId || '', drivingLicense: data.drivingLicense || '',
          });
          setReference({
            refName: data.refName || '',
            refMobile: data.refMobile || '',
            relationship: data.relationship || '',
            borrowerType: data.borrowerType || 'Individual',
            previousLoanHistory: data.previousLoanHistory || 'No',
            riskLevel: data.riskLevel || 'Low',
            status: data.status || 'Active'
          });
          if (data.documents) {
            setDocuments({
              aadhaarFront: { file: null, preview: data.documents.aadhaarFront || null },
              aadhaarBack: { file: null, preview: data.documents.aadhaarBack || null },
              panCard: { file: null, preview: data.documents.panCard || null },
              borrowerPhoto: { file: null, preview: data.documents.borrowerPhoto || null },
              agreement: { file: null, preview: data.documents.agreement || null },
              others: { file: null, preview: data.documents.others || null },
            });
          }
        } catch (error) {
          toast.error('Failed to load borrower data');
          navigate('/borrowers');
        } finally {
          setLoading(false);
        }
      }
      fetchBorrower();
    }
  }, [isEdit, id, navigate, toast]);

  const validateStep = (stepNum: number) => {
    const newErrors: Record<string, string> = {};

    if (stepNum === 1) {
      if (!basic.fullName.trim()) newErrors.fullName = 'Full Name is required';
      if (!basic.mobile.trim()) newErrors.mobile = 'Mobile Number is required';
      else if (!/^\d{10}$/.test(basic.mobile)) newErrors.mobile = 'Invalid Mobile Number (10 digits)';
    }

    if (stepNum === 2) {
      if (!address.line1.trim()) newErrors.line1 = 'Address Line 1 is required';
      if (!address.city.trim()) newErrors.city = 'City is required';
      if (!address.state.trim()) newErrors.state = 'State is required';
      if (!address.pincode.trim()) newErrors.pincode = 'Pincode is required';
      else if (!/^\d{6}$/.test(address.pincode)) newErrors.pincode = 'Invalid Pincode (6 digits)';
    }

    if (stepNum === 3) {
      if (!idProof.aadhaar.trim()) newErrors.aadhaar = 'Aadhaar Number is required';
      else if (!/^\d{12}$/.test(idProof.aadhaar.replace(/\s/g, ''))) newErrors.aadhaar = 'Invalid Aadhaar (12 digits)';
    }

    if (stepNum === 5) {
      if (!reference.refName.trim()) newErrors.refName = 'Reference Name is required';
      if (!reference.refMobile.trim()) newErrors.refMobile = 'Reference Mobile is required';
      else if (!/^\d{10}$/.test(reference.refMobile)) newErrors.refMobile = 'Invalid Reference Mobile (10 digits)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (docType: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File must be less than 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setDocuments(prev => ({ ...prev, [docType]: { file, preview: reader.result as string } }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeFile = (docType: string) => {
    setDocuments(prev => ({ ...prev, [docType]: { file: null, preview: null } }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(5)) return;
    
    setSubmitting(true);
    try {
      const documentsPayload: Record<string, string> = {};
      Object.entries(documents).forEach(([key, doc]) => {
        if (doc.preview) {
          documentsPayload[key] = doc.preview;
        }
      });

      const payload: any = {
        ...basic,
        ...address,
        ...idProof,
        ...reference,
        aadhaar: idProof.aadhaar.replace(/\s/g, ''),
        monthlyIncome: basic.monthlyIncome ? Number(basic.monthlyIncome) : undefined,
      };

      if (Object.keys(documentsPayload).length > 0) {
        payload.documents = documentsPayload;
      }

      // Cleanup empty strings that might cause backend validation/cast errors
      Object.keys(payload).forEach(key => {
        if (payload[key] === '' || payload[key] === null || payload[key] === undefined) {
          delete payload[key];
        }
      });

      if (isEdit) {
        await apiClient.patch(API.BORROWERS.UPDATE(id!), payload);
        toast.success('Borrower updated successfully.');
      } else {
        await apiClient.post(API.BORROWERS.CREATE, payload);
        toast.success('Borrower created successfully.');
      }
      navigate('/borrowers');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Action failed.');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(s => Math.min(s + 1, 5));
    }
  };
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  if (loading) return <div className="py-10 text-center text-muted">Loading...</div>;

  const getInputClass = (fieldName: string) => {
    const base = 'w-full px-4 py-2.5 bg-surface border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 transition-colors';
    const state = errors[fieldName] 
      ? 'border-danger-500 focus:ring-danger-500/20 focus:border-danger-500' 
      : 'border-border focus:ring-primary-500/20 focus:border-primary-500';
    return `${base} ${state}`;
  };

  const docLabels: Record<string, string> = {
    aadhaarFront: 'Aadhaar Front',
    aadhaarBack: 'Aadhaar Back',
    panCard: 'PAN Card',
    borrowerPhoto: 'Borrower Photo',
    agreement: 'Loan Agreement',
    others: 'Additional Document',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/borrowers" className="p-2 border border-border rounded-lg hover:bg-surface transition-colors cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-muted" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-heading">
            {isEdit ? 'Edit Borrower' : 'Add New Borrower'}
          </h1>
          <p className="text-sm text-subtle mt-1">
            {isEdit ? 'Update borrower information.' : 'Register a new borrower — Step ' + step + ' of 5'}
          </p>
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
                <button 
                  type="button" 
                  onClick={() => {
                    if (s.id < step) {
                      setStep(s.id);
                    } else if (s.id === step + 1) {
                      nextStep();
                    }
                  }} 
                  className={`flex items-center gap-2 cursor-pointer transition-all ${isActive ? 'text-primary-600' : isDone ? 'text-success-600' : 'text-muted hover:text-primary-400'}`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${isActive ? 'border-primary-500 bg-primary-500/10' : isDone ? 'border-success-500 bg-success-500/10' : 'border-border bg-surface'}`}>
                    {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className="text-xs font-semibold hidden sm:block">{s.label}</span>
                </button>
                {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-3 rounded-full ${isDone ? 'bg-success-500' : 'bg-border'}`} />}
              </div>
            );
          })}
        </div>
      </div>

      <form noValidate onSubmit={step === 5 ? handleSubmit : (e) => { e.preventDefault(); nextStep(); }}>
        {step === 1 && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2"><User className="w-5 h-5 text-primary-600" /> Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Full Name <span className="text-danger-500">*</span></label>
                  <input type="text" value={basic.fullName} onChange={e => { setBasic(p => ({ ...p, fullName: e.target.value })); if(errors.fullName) setErrors(prev => ({...prev, fullName: ''})); }} className={getInputClass('fullName')} placeholder="e.g. Rajesh Kumar" />
                  {errors.fullName && <p className="text-xs text-danger-500 mt-1">{errors.fullName}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Mobile Number <span className="text-danger-500">*</span></label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input type="tel" maxLength={10} value={basic.mobile} onChange={e => { setBasic(p => ({ ...p, mobile: e.target.value })); if(errors.mobile) setErrors(prev => ({...prev, mobile: ''})); }} className={`${getInputClass('mobile')} pl-11`} placeholder="9876543210" />
                  </div>
                  {errors.mobile && <p className="text-xs text-danger-500 mt-1">{errors.mobile}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Alternate Mobile</label>
                  <input type="tel" maxLength={10} value={basic.altMobile} onChange={e => setBasic(p => ({ ...p, altMobile: e.target.value }))} className={getInputClass('altMobile')} placeholder="Optional" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Gender</label>
                  <div className="flex items-center gap-3">
                    {GENDER_OPTIONS.map(g => (
                      <button key={g} type="button" onClick={() => setBasic(p => ({ ...p, gender: g }))} className={`px-4 py-2.5 rounded-lg border-2 text-sm font-medium transition-all cursor-pointer ${basic.gender === g ? 'border-primary-500 bg-primary-500/5 text-primary-600' : 'border-border text-subtle hover:border-primary-500/30'}`}>{g}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Date of Birth</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input type="date" value={basic.dob} onChange={e => setBasic(p => ({ ...p, dob: e.target.value }))} className={`${getInputClass('dob')} pl-11`} />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Occupation</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input type="text" value={basic.occupation} onChange={e => setBasic(p => ({ ...p, occupation: e.target.value }))} className={`${getInputClass('occupation')} pl-11`} placeholder="e.g. Business, Farmer" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Monthly Income</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">₹</span>
                    <input type="number" value={basic.monthlyIncome} onChange={e => setBasic(p => ({ ...p, monthlyIncome: e.target.value }))} className={`${getInputClass('monthlyIncome')} pl-8`} placeholder="Optional" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2"><MapPin className="w-5 h-5 text-primary-600" /> Address Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="block text-sm font-medium text-heading">Address Line 1 <span className="text-danger-500">*</span></label>
                  <input type="text" value={address.line1} onChange={e => { setAddress(p => ({ ...p, line1: e.target.value })); if(errors.line1) setErrors(prev => ({...prev, line1: ''})); }} className={getInputClass('line1')} placeholder="Door No, Street Name" />
                  {errors.line1 && <p className="text-xs text-danger-500 mt-1">{errors.line1}</p>}
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="block text-sm font-medium text-heading">Address Line 2</label>
                  <input type="text" value={address.line2} onChange={e => setAddress(p => ({ ...p, line2: e.target.value }))} className={getInputClass('line2')} placeholder="Landmark" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Village / Area</label>
                  <input type="text" value={address.area} onChange={e => setAddress(p => ({ ...p, area: e.target.value }))} className={getInputClass('area')} placeholder="e.g. T. Nagar" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">City / Town <span className="text-danger-500">*</span></label>
                  <input type="text" value={address.city} onChange={e => { setAddress(p => ({ ...p, city: e.target.value })); if(errors.city) setErrors(prev => ({...prev, city: ''})); }} className={getInputClass('city')} placeholder="e.g. Chennai" />
                  {errors.city && <p className="text-xs text-danger-500 mt-1">{errors.city}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">District</label>
                  <input type="text" value={address.district} onChange={e => setAddress(p => ({ ...p, district: e.target.value }))} className={getInputClass('district')} placeholder="e.g. Chennai" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">State <span className="text-danger-500">*</span></label>
                  <input type="text" value={address.state} onChange={e => { setAddress(p => ({ ...p, state: e.target.value })); if(errors.state) setErrors(prev => ({...prev, state: ''})); }} className={getInputClass('state')} placeholder="e.g. Tamil Nadu" />
                  {errors.state && <p className="text-xs text-danger-500 mt-1">{errors.state}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Pincode <span className="text-danger-500">*</span></label>
                  <input type="text" maxLength={6} value={address.pincode} onChange={e => { setAddress(p => ({ ...p, pincode: e.target.value })); if(errors.pincode) setErrors(prev => ({...prev, pincode: ''})); }} className={getInputClass('pincode')} placeholder="e.g. 600017" />
                  {errors.pincode && <p className="text-xs text-danger-500 mt-1">{errors.pincode}</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary-600" /> Identity Proof Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Aadhaar Number <span className="text-danger-500">*</span></label>
                  <input type="text" maxLength={14} value={idProof.aadhaar} onChange={e => { setIdProof(p => ({ ...p, aadhaar: e.target.value })); if(errors.aadhaar) setErrors(prev => ({...prev, aadhaar: ''})); }} className={getInputClass('aadhaar')} placeholder="9876 5432 1012" />
                  {errors.aadhaar && <p className="text-xs text-danger-500 mt-1">{errors.aadhaar}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">PAN Number</label>
                  <input type="text" maxLength={10} value={idProof.pan} onChange={e => setIdProof(p => ({ ...p, pan: e.target.value.toUpperCase() }))} className={getInputClass('pan')} placeholder="ABCDE1234F" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Voter ID</label>
                  <input type="text" value={idProof.voterId} onChange={e => setIdProof(p => ({ ...p, voterId: e.target.value }))} className={getInputClass('voterId')} placeholder="Optional" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Driving License</label>
                  <input type="text" value={idProof.drivingLicense} onChange={e => setIdProof(p => ({ ...p, drivingLicense: e.target.value }))} className={getInputClass('drivingLicense')} placeholder="Optional" />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2"><Upload className="w-5 h-5 text-primary-600" /> Upload Documents</h3>
              <p className="text-xs text-muted">Accepted formats: JPG, PNG, PDF. Max 5MB per file.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(docLabels).map(([key, label]) => {
                  const doc = documents[key];
                  return (
                    <div key={key} className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${doc.file ? 'border-success-500/40 bg-success-500/5' : 'border-border hover:border-primary-500/30'}`}>
                      {doc.preview ? (
                        <div className="relative">
                          {doc.file?.type.startsWith('image/') ? (
                            <img src={doc.preview} alt={label} className="w-full h-24 object-cover rounded-lg mb-3" />
                          ) : (
                            <div className="w-full h-24 bg-surface rounded-lg mb-3 flex items-center justify-center">
                              <FileText className="w-8 h-8 text-muted" />
                            </div>
                          )}
                          <p className="text-xs font-medium text-heading truncate">{doc.file?.name}</p>
                          <p className="text-[10px] text-muted mt-0.5">{((doc.file?.size || 0) / 1024).toFixed(0)} KB</p>
                          <button type="button" onClick={() => removeFile(key)} className="absolute -top-2 -right-2 w-6 h-6 bg-danger-500 text-white rounded-full flex items-center justify-center hover:bg-danger-600 cursor-pointer"><X className="w-3 h-3" /></button>
                        </div>
                      ) : (
                        <button type="button" onClick={() => fileInputRefs.current[key]?.click()} className="w-full cursor-pointer">
                          <div className="w-12 h-12 rounded-full bg-surface border border-border mx-auto flex items-center justify-center mb-3"><Upload className="w-5 h-5 text-muted" /></div>
                          <p className="text-sm font-semibold text-heading">{label}</p>
                        </button>
                      )}
                      <input ref={el => { fileInputRefs.current[key] = el; }} type="file" accept="image/*,.pdf" onChange={(e) => handleFileChange(key, e)} className="hidden" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-6 space-y-6">
              <h3 className="text-lg font-semibold text-heading border-b border-border pb-2 flex items-center gap-2"><Users className="w-5 h-5 text-primary-600" /> Reference & Risk Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Reference Person Name <span className="text-danger-500">*</span></label>
                  <input type="text" value={reference.refName} onChange={e => { setReference(p => ({ ...p, refName: e.target.value })); if(errors.refName) setErrors(prev => ({...prev, refName: ''})); }} className={getInputClass('refName')} placeholder="e.g. Suresh Kumar" />
                  {errors.refName && <p className="text-xs text-danger-500 mt-1">{errors.refName}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Reference Mobile <span className="text-danger-500">*</span></label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input type="tel" maxLength={10} value={reference.refMobile} onChange={e => { setReference(p => ({ ...p, refMobile: e.target.value })); if(errors.refMobile) setErrors(prev => ({...prev, refMobile: ''})); }} className={`${getInputClass('refMobile')} pl-11`} placeholder="9876543211" />
                  </div>
                  {errors.refMobile && <p className="text-xs text-danger-500 mt-1">{errors.refMobile}</p>}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Relationship</label>
                  <select value={reference.relationship} onChange={e => setReference(p => ({ ...p, relationship: e.target.value }))} className={`${getInputClass('relationship')} cursor-pointer`}>
                    <option value="">Select relationship</option>
                    {RELATIONSHIPS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Borrower Type</label>
                  <div className="flex items-center gap-2">
                    {BORROWER_TYPES.map(bt => (
                      <button key={bt} type="button" onClick={() => setReference(p => ({ ...p, borrowerType: bt }))} className={`px-3 py-2 rounded-lg border-2 text-xs font-medium cursor-pointer ${reference.borrowerType === bt ? 'border-primary-500 bg-primary-500/5 text-primary-600' : 'border-border text-subtle'}`}>{bt}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Previous Loan History</label>
                  <div className="flex items-center gap-3">
                    {['Yes', 'No'].map(v => (
                      <button key={v} type="button" onClick={() => setReference(p => ({ ...p, previousLoanHistory: v }))} className={`px-4 py-2.5 rounded-lg border-2 text-sm font-medium cursor-pointer ${reference.previousLoanHistory === v ? 'border-primary-500 bg-primary-500/5 text-primary-600' : 'border-border text-subtle'}`}>{v}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-heading">Risk Level</label>
                  <div className="flex items-center gap-2">
                    {RISK_LEVELS.map(rl => {
                      const isActive = reference.riskLevel === rl;
                      let colorClass = 'border-border text-subtle';
                      if (isActive) {
                        if (rl === 'Low') colorClass = 'border-success-500 bg-success-500/5 text-success-600';
                        if (rl === 'Medium') colorClass = 'border-warning-500 bg-warning-500/5 text-warning-600';
                        if (rl === 'High') colorClass = 'border-danger-500 bg-danger-500/5 text-danger-600';
                      }
                      return (
                        <button key={rl} type="button" onClick={() => setReference(p => ({ ...p, riskLevel: rl }))} className={`px-4 py-2.5 rounded-lg border-2 text-sm font-medium cursor-pointer ${colorClass}`}>{rl}</button>
                      );
                    })}
                  </div>
                </div>
                {isEdit && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-heading">Status</label>
                    <div className="flex items-center gap-3">
                      {['Active', 'Inactive'].map(s => (
                        <button key={s} type="button" onClick={() => setReference(p => ({ ...p, status: s }))} className={`px-4 py-2.5 rounded-lg border-2 text-sm font-medium cursor-pointer ${reference.status === s ? 'border-primary-500 bg-primary-500/5 text-primary-600' : 'border-border text-subtle'}`}>{s}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="bg-card border border-border rounded-xl px-6 py-4 flex items-center justify-between mt-6">
          <div>
            {step > 1 && (
              <button type="button" onClick={prevStep} disabled={submitting} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50">
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/borrowers" className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors cursor-pointer">Cancel</Link>
            {step < 5 ? (
              <button type="submit" className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button type="submit" disabled={submitting} className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50">
                <Save className="w-4 h-4" /> {submitting ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Borrower')}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
