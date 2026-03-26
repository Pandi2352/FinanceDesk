import { Link } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-6">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-danger-500/10 flex items-center justify-center mx-auto">
          <Lock className="w-10 h-10 text-danger-600" />
        </div>
        <h1 className="text-2xl font-bold text-heading mt-6">Unauthorized</h1>
        <p className="text-sm text-subtle mt-2">Your session has expired or you don't have permission to access this page.</p>
        <div className="flex items-center justify-center gap-3 mt-8">
          <button onClick={() => window.history.back()} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2 cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          <Link to="/login" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
            <Lock className="w-4 h-4" /> Login Again
          </Link>
        </div>
      </div>
    </div>
  );
}
