import React from 'react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="px-6 py-4 border-t border-border bg-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-subtle">
          <span className="font-medium text-muted">© {currentYear}</span>
          <span className="w-1 h-1 rounded-full bg-border" />
          <span className="font-bold text-primary-600/70">FinanceDesk</span>
          <span className="w-1 h-1 rounded-full bg-border" />
          <span>All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
