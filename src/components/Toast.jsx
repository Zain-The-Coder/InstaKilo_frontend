import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose, duration = 4000 }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right max-w-sm w-full bg-white shadow-lg border border-gray-100 rounded-lg pointer-events-auto flex ring-1 ring-black/5 overflow-hidden dark:bg-neutral-900 dark:border-neutral-700 dark:ring-white/5">
      <div className="p-4 w-full">
        <div className="flex items-start">
          <div className="shrink-0">
            {type === 'success' ? (
              <CheckCircle className="h-6 w-6 text-green-500" />
            ) : (
              <AlertCircle className="h-6 w-6 text-red-500" />
            )}
          </div>
          <div className="ml-3 w-0 flex-1 pt-0.5">
            <p className="text-sm font-medium text-gray-900 dark:text-neutral-50">
              {type === 'success' ? 'Success' : 'Error'}
            </p>
            <p className="mt-1 text-xs text-gray-500 leading-normal dark:text-neutral-400">{message}</p>
          </div>
          <div className="ml-4 shrink-0 flex">
            <button
              onClick={onClose}
              type="button"
              className="inline-flex text-gray-400 hover:text-gray-500 transition-colors dark:text-neutral-400 dark:hover:text-neutral-200 cursor-pointer"
            >
              <span className="sr-only">Close</span>
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
