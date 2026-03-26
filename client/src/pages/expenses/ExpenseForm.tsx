import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { useToast } from '../../components/ui/Toast';
import {
  ArrowLeft,
  Save,
  Building,
  Fuel,
  Users,
  Phone,
  Car,
  Scale,
  MoreHorizontal,
  Loader2,
} from 'lucide-react';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

type ExpenseCategory = 'office_rent' | 'fuel' | 'salary' | 'phone' | 'travel' | 'legal' | 'other';

interface ExpenseFormProps {
  mode: 'create' | 'edit';
}

const categories: { value: ExpenseCategory; label: string; icon: React.ElementType; color: string; bg: string }[] = [
  { value: 'office_rent', label: 'Office Rent', icon: Building, color: 'text-blue-600', bg: 'bg-blue-500/10' },
  { value: 'fuel', label: 'Fuel', icon: Fuel, color: 'text-amber-600', bg: 'bg-amber-500/10' },
  { value: 'salary', label: 'Salary', icon: Users, color: 'text-purple-600', bg: 'bg-purple-500/10' },
  { value: 'phone', label: 'Phone', icon: Phone, color: 'text-green-600', bg: 'bg-green-500/10' },
  { value: 'travel', label: 'Travel', icon: Car, color: 'text-cyan-600', bg: 'bg-cyan-500/10' },
  { value: 'legal', label: 'Legal', icon: Scale, color: 'text-red-600', bg: 'bg-red-500/10' },
  { value: 'other', label: 'Other', icon: MoreHorizontal, color: 'text-subtle', bg: 'bg-subtle/10' },
];

export default function ExpenseForm({ mode }: ExpenseFormProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const toast = useToast();
  const isEdit = mode === 'edit';

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'other' as ExpenseCategory,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      const fetchExpense = async () => {
        try {
          const res = await apiClient.get(API.EXPENSES.BY_ID(id));
          const exp = res.data;
          setFormData({
            title: exp.title,
            amount: String(exp.amount),
            category: exp.category,
            date: exp.date.split('T')[0],
            notes: exp.notes || '',
          });
        } catch (err) {
          toast.error('Failed to load expense details');
          navigate('/expenses');
        } finally {
          setLoading(false);
        }
      };
      fetchExpense();
    }
  }, [isEdit, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const data = {
        ...formData,
        amount: Number(formData.amount),
      };

      if (isEdit && id) {
        await apiClient.patch(API.EXPENSES.BY_ID(id), data);
        toast.success('Expense updated successfully.');
      } else {
        await apiClient.post(API.EXPENSES.CREATE, data);
        toast.success('Expense added successfully.');
      }
      navigate('/expenses');
    } catch (err) {
      toast.error('Failed to save expense');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const inputClass =
    'w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors cursor-pointer';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/expenses" className="p-2 border border-border rounded-lg hover:bg-surface transition-colors cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-muted" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-heading">
            {isEdit ? 'Edit Expense' : 'Add New Expense'}
          </h1>
          <p className="text-sm text-subtle mt-1">
            {isEdit ? 'Update expense details.' : 'Record a new business expense.'}
          </p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            <h3 className="text-lg font-semibold text-heading border-b border-border pb-2">Expense Details</h3>

            <div className="space-y-2">
              <label htmlFor="title" className="block text-sm font-medium text-heading">
                Title <span className="text-danger-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                className={inputClass}
                placeholder="e.g. Office Rent — March 2026"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="amount" className="block text-sm font-medium text-heading">
                  Amount <span className="text-danger-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">₹</span>
                  <input
                    type="number"
                    id="amount"
                    name="amount"
                    required
                    min="1"
                    value={formData.amount}
                    onChange={handleChange}
                    className={`${inputClass} pl-8`}
                    placeholder="15,000"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="date" className="block text-sm font-medium text-heading">
                  Date <span className="text-danger-500">*</span>
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  required
                  value={formData.date}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-heading">
                Category <span className="text-danger-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = formData.category === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, category: cat.value }))}
                      className={`p-3 rounded-xl border-2 text-center transition-all cursor-pointer ${
                        isSelected
                          ? 'border-primary-500 bg-primary-500/5 ring-2 ring-primary-500/20'
                          : 'border-border hover:border-primary-500/30 hover:bg-surface/50'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mx-auto mb-2 ${cat.bg}`}>
                        <Icon className={`w-4 h-4 ${cat.color}`} />
                      </div>
                      <p className={`text-xs font-semibold ${isSelected ? 'text-primary-600' : 'text-heading'}`}>
                        {cat.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="notes" className="block text-sm font-medium text-heading">Notes</label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleChange}
                className={`${inputClass} resize-none`}
                placeholder="Any additional details about this expense..."
              />
            </div>
          </div>

          <div className="px-6 py-4 border-t border-border bg-surface/30 flex items-center justify-end gap-3">
            <Link
              to="/expenses"
              className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isEdit ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
