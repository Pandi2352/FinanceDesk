import { Link } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

export default function ServerErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-6">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-accent-500/10 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-10 h-10 text-accent-600" />
        </div>
        <h1 className="text-2xl font-bold text-heading mt-6">Something Went Wrong</h1>
        <p className="text-sm text-subtle mt-2">The server encountered an error. Please try again or contact support if the issue persists.</p>
        <div className="flex items-center justify-center gap-3 mt-8">
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2 cursor-pointer">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
          <Link to="/dashboard" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
            <Home className="w-4 h-4" /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
