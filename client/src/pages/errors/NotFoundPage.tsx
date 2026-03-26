import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-6">
      <div className="text-center max-w-md">
        <p className="text-8xl font-extrabold text-primary-600/20">404</p>
        <h1 className="text-2xl font-bold text-heading mt-4">Page Not Found</h1>
        <p className="text-sm text-subtle mt-2">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex items-center justify-center gap-3 mt-8">
          <button onClick={() => window.history.back()} className="px-4 py-2 bg-surface border border-border text-heading text-sm font-medium rounded-lg hover:bg-surface/80 transition-colors flex items-center gap-2 cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          <Link to="/dashboard" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 cursor-pointer">
            <Home className="w-4 h-4" /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
