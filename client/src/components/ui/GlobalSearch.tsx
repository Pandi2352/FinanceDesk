import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, User, Users, Briefcase, FileText, Loader2, ArrowRight, Wallet, History, CreditCard } from 'lucide-react';
import apiClient from '../../api/client';
import API from '../../api/endpoints';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  link: string;
  type: 'Borrower' | 'User' | 'Loan';
  status: string;
}

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ borrowers: SearchResult[], users: SearchResult[], loans: SearchResult[] }>({ borrowers: [], users: [], loans: [] });
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const flatResults = [...results.loans, ...results.borrowers, ...results.users];

  const handleOpen = useCallback(() => {
    setOpen(true);
    setQuery('');
    setResults({ borrowers: [], users: [], loans: [] });
    setSelectedIndex(0);
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        handleOpen();
      }
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleOpen, handleClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ borrowers: [], users: [], loans: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(API.SEARCH(query));
        setResults({
          borrowers: res.data.borrowers || [],
          users: res.data.users || [],
          loans: (res.data.loans || []).map((l: any) => ({ ...l, type: 'Loan' as const }))
        });
        setSelectedIndex(0);
      } catch (error) {
        console.error('Search failed', error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelection = (item: SearchResult) => {
    navigate(item.link);
    handleClose();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (flatResults.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + flatResults.length) % (flatResults.length || 1));
    } else if (e.key === 'Enter') {
      if (flatResults[selectedIndex]) {
        handleSelection(flatResults[selectedIndex]);
      }
    }
  };

  if (!open) return null;

  const renderGroup = (title: string, items: SearchResult[], startIdx: number, Icon: any) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-4 last:mb-0">
        <div className="px-3 py-2 flex items-center justify-between">
          <span className="text-[10px] font-bold text-muted uppercase tracking-wider flex items-center gap-2">
            <Icon className="w-3 h-3" /> {title}
          </span>
          <span className="text-[10px] text-muted/50">{items.length} found</span>
        </div>
        <div className="space-y-1">
          {items.map((item, idx) => {
            const currentIdx = startIdx + idx;
            const isSelected = currentIdx === selectedIndex;
            return (
              <button
                key={item.id}
                onClick={() => handleSelection(item)}
                onMouseEnter={() => setSelectedIndex(currentIdx)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left group ${
                  isSelected ? 'bg-primary-600 shadow-lg shadow-primary-600/20 translate-x-1' : 'hover:bg-surface'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isSelected ? 'bg-white/20' : 'bg-surface border border-border group-hover:border-primary-500/30'}`}>
                  {item.type === 'Loan' ? <Briefcase className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-blue-600'}`} /> : 
                   item.type === 'Borrower' ? <User className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-success-600'}`} /> :
                   <Users className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-primary-600'}`} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold truncate ${isSelected ? 'text-white' : 'text-heading'}`}>{item.title}</p>
                  <p className={`text-[10px] truncate ${isSelected ? 'text-white/80' : 'text-subtle'}`}>{item.subtitle}</p>
                </div>
                {item.status && (
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1.5 ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-surface border border-border text-muted uppercase tracking-wider'
                  }`}>
                    {item.status}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-in fade-in cursor-default" onClick={handleClose} />

      <div className="relative w-full max-w-2xl bg-card border border-white/5 shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="relative flex items-center border-b border-border p-5 bg-card">
          <Search className="w-5 h-5 text-muted mr-4" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent border-none outline-none text-heading text-lg placeholder:text-muted"
            placeholder="Search loans, borrowers, or users (Ctrl+K)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
          />
          {loading ? (
            <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
          ) : (
             <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-surface border border-border">
                <span className="text-[10px] font-bold text-muted">ESC</span>
             </div>
          )}
        </div>

        <div className="max-h-[60vh] overflow-y-auto overflow-x-hidden p-3 custom-scrollbar bg-card">
          {!query && (
            <div className="p-10 text-center animate-in fade-in duration-500">
               <div className="relative w-16 h-16 mx-auto mb-6">
                 <div className="absolute inset-0 bg-primary-500/20 blur-xl rounded-full" />
                 <div className="relative w-16 h-16 rounded-2xl bg-surface border border-border flex items-center justify-center">
                    <History className="w-8 h-8 text-primary-600" />
                 </div>
               </div>
              <h3 className="text-sm font-semibold text-heading">Omni-Search Terminal</h3>
              <p className="text-xs text-subtle mt-2 max-w-[280px] mx-auto leading-relaxed">
                Connect instantly to financial records across your entire portfolio using our global index.
              </p>
            </div>
          )}

          {query && flatResults.length === 0 && !loading && (
            <div className="p-12 text-center text-muted animate-in fade-in">
              <p className="text-sm">No indexed records match <span className="text-heading font-bold">"{query}"</span></p>
              <button onClick={() => setQuery('')} className="mt-4 text-xs font-bold text-primary-600 hover:text-primary-700">Clear Search</button>
            </div>
          )}

          {renderGroup('Active & Recent Loans', results.loans, 0, Briefcase)}
          {renderGroup('Borrower Registry', results.borrowers, results.loans.length, User)}
          {renderGroup('System Users', results.users, results.loans.length + results.borrowers.length, Users)}
        </div>

        <div className="p-3 border-t border-border bg-surface/30 flex items-center justify-between text-[10px] text-muted">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><span className="p-1 bg-card border border-border rounded-md text-[9px] font-bold text-heading">ENTER</span> to select record</span>
            <span className="flex items-center gap-1"><span className="p-1 bg-card border border-border rounded-md text-[9px] font-bold text-heading">ESC</span> to close</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="opacity-50 italic">Powered by</span>
            <span className="font-bold text-primary-600 tracking-tight">FinanceDesk v1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
