import React from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

const ApiState = ({ loading, error, onRetry, children, className = '' }) => {
  if (loading) {
    return (
      <div className={`flex flex-col items-center justify-center h-64 gap-2 text-slate-400 text-sm ${className}`}>
        <Loader2 size={20} className="animate-spin text-primary dark:text-accent" />
        <span>Loading data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex flex-col items-center justify-center h-64 gap-3 px-4 ${className}`}>
        <div className="flex items-center gap-2 text-danger text-sm">
          <AlertCircle size={18} />
          <span>Failed to load data</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 text-center max-w-md">{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-1.5 text-xs font-bold rounded-xl bg-primary text-white hover:bg-primary-light transition-colors"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  return children;
};

export default ApiState;
