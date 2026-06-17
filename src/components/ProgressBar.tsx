import React from "react";

// components/ProgressBar.tsx
interface ProgressBarProps {
  percent: number;
  status?: 'Pending' | 'Processing' | 'Completed' | 'Cancelled';
  currentItem?: number;
  totalItems?: number;
}

const statusConfig: Record<string, { 
  label: string; 
  color: string; 
  bgColor: string;
  gradientColor: string;
}> = {
  'Pending': {
    label: 'Pending',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-100',
    gradientColor: 'from-yellow-400 to-yellow-500'
  },
  'Processing': {
    label: 'Processing',
    color: 'text-purple-700',
    bgColor: 'bg-purple-100',
    gradientColor: 'from-purple-600 to-pink-600'
  },
  'Completed': {
    label: 'Completed',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
    gradientColor: 'from-green-500 to-green-600'
  },
  'Cancelled': {
    label: 'Cancelled',
    color: 'text-gray-700',
    bgColor: 'bg-gray-100',
    gradientColor: 'from-gray-400 to-gray-500'
  },
};

export default function ProgressBar({ percent, status, currentItem, totalItems }: ProgressBarProps) {
  // Calculate failed items when status is completed but not all items are processed
  const failedItems = status === 'Completed' && currentItem !== undefined && totalItems !== undefined 
    ? Math.max(0, totalItems - currentItem) 
    : 0;

  // When completed with failed items, show 100% to indicate process completion
  const normalizedPercent = status === 'Completed' && failedItems > 0 
    ? 100 
    : Math.min(Math.max(percent || 0, 0), 100);
  
  // Get status config with fallback
  const config = status ? statusConfig[status] : null;
  
  // Default gradient if no status provided or config not found
  const gradientColor = config?.gradientColor || 'from-purple-600 to-pink-600';

  // Format numbers with commas for better readability
  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-700">
          Progress
          {currentItem !== undefined && totalItems !== undefined && (
            <span className="text-xs text-gray-500 ml-1">
              ({formatNumber(currentItem)}/{formatNumber(totalItems)} items)
            </span>
          )}
        </span>
        <div className="flex items-center gap-2">
          {status && config && (
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${config.bgColor} ${config.color}`}>
              {config.label}
            </span>
          )}
          <span className="text-sm font-medium text-gray-700">{normalizedPercent.toFixed(1)}%</span>
        </div>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${gradientColor} rounded-full transition-all duration-500 ease-out relative`}
          style={{ width: `${normalizedPercent}%` }}
        >
          {/* Animated shimmer effect - show when actively processing */}
          {status === 'Processing' && normalizedPercent > 0 && normalizedPercent < 100 && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
          )}
          
          {/* Pulse effect for processing */}
          {status === 'Processing' && normalizedPercent > 0 && normalizedPercent < 100 && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
          )}
        </div>
      </div>

      {/* Additional progress details */}
      {currentItem !== undefined && totalItems !== undefined && totalItems > 0 && (
        <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
          {status === 'Completed' && failedItems > 0 ? (
            <>
              <span className="text-red-600 font-medium">
                Failed: {formatNumber(failedItems)} items
              </span>
              <span className="text-green-600">
                Successful: {formatNumber(currentItem)} items
              </span>
            </>
          ) : (
            <>
              <span>Remaining: {formatNumber(Math.max(0, totalItems - currentItem))} items</span>
              {status === 'Processing' && totalItems > 0 && (
                <span>
                  ETA: {normalizedPercent > 0 ? 'Calculating...' : 'Unknown'}
                </span>
              )}
            </>
          )}
        </div>
      )}

      {/* Progress status message */}
      {status && (
        <div className="mt-2 text-xs">
          {status === 'Pending' && (
            <p className="text-yellow-600 flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Waiting to start processing...
            </p>
          )}
          {status === 'Processing' && (
            <p className="text-purple-600 flex items-center">
              <div className="w-3 h-3 mr-1">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-purple-600"></div>
              </div>
              Currently processing data...
            </p>
          )}
          {status === 'Completed' && failedItems === 0 && (
            <p className="text-green-600 flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Processing completed successfully!
            </p>
          )}
          {status === 'Completed' && failedItems > 0 && (
            <p className="text-orange-600 flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Processing completed with {formatNumber(failedItems)} failed items
            </p>
          )}
          {status === 'Cancelled' && (
            <p className="text-gray-600 flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Processing was cancelled.
            </p>
          )}
        </div>
      )}
    </div>
  );
}