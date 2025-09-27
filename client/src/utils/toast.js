// Toast utility functions for consistent toast styling in both light and dark modes
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import React from 'react';

/**
 * Helper function to detect dark mode
 */
const isDarkMode = () => {
  return document.documentElement.classList.contains('dark') || 
         localStorage.getItem('theme') === 'dark';
};

/**
 * Create toasts with dark mode awareness
 */
export const createToasts = {
  // Success toast with dark mode support
  success: (message, options = {}) => {
    return toast.success(message, {
      icon: <CheckCircle size={16} className={isDarkMode() ? "text-green-400" : "text-green-500"} />,
      style: isDarkMode() 
        ? { background: '#1f2937', color: '#ffffff', border: '1px solid #374151' }
        : { background: '#ecfdf5', color: '#10b981' },
      duration: 3000,
      ...options
    });
  },

  // Error toast with dark mode support
  error: (message, options = {}) => {
    return toast.error(message, {
      icon: <XCircle size={16} className={isDarkMode() ? "text-red-400" : "text-red-500"} />,
      style: isDarkMode() 
        ? { background: '#1f2937', color: '#ffffff', border: '1px solid #374151' }
        : { background: '#fee2e2', color: '#ef4444' },
      duration: 3000,
      ...options
    });
  },

  // Warning toast with dark mode support
  warning: (message, options = {}) => {
    return toast.custom(
      (t) => (
        <div
          className={`${
            t.visible ? 'animate-enter' : 'animate-leave'
          } max-w-md w-full shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
          style={
            isDarkMode() 
              ? { background: '#1f2937', color: '#ffffff', border: '1px solid #374151' }
              : { background: '#fff9e6', color: '#9c5221' }
          }
        >
          <div className="flex-1 w-0 p-3">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertCircle 
                  size={16} 
                  className={isDarkMode() ? "text-yellow-300" : "text-yellow-500"} 
                />
              </div>
              <div className="ml-3 flex-1">
                {message}
              </div>
            </div>
          </div>
          <div className="flex">
            <button
              onClick={() => toast.dismiss(t.id)}
              className={`w-full border border-transparent rounded-r-lg p-3 flex items-center justify-center text-sm font-medium ${
                isDarkMode() 
                  ? "text-gray-300 hover:text-white" 
                  : "text-gray-700 hover:text-gray-800"
              }`}
            >
              Dismiss
            </button>
          </div>
        </div>
      ),
      {
        duration: 3000,
        ...options
      }
    );
  },

  // Custom toast with dark mode support
  info: (message, options = {}) => {
    return toast(message, {
      icon: '💡',
      style: isDarkMode() 
        ? { background: '#1f2937', color: '#ffffff', border: '1px solid #374151' }
        : { background: '#e0f2fe', color: '#0369a1' },
      duration: 3000,
      ...options
    });
  }
};

/**
 * This function only clears existing toasts.
 * It intentionally does not try to modify any global toast settings 
 * to avoid the "Cannot convert undefined or null to object" error.
 */
export const configureToast = () => {
  try {
    // Just dismiss all existing toasts
    toast.dismiss();
  } catch (error) {
    console.error('Error in configureToast:', error);
  }
};