"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

type FeedbackType = 'success' | 'error';

interface FeedbackOptions {
  type: FeedbackType;
  title: string;
  message?: string;
  buttonText?: string;
}

interface FeedbackContextType {
  showFeedback: (options: FeedbackOptions) => void;
  closeFeedback: () => void;
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [feedback, setFeedback] = useState<FeedbackOptions | null>(null);

  const showFeedback = useCallback((options: FeedbackOptions) => {
    setFeedback(options);
  }, []);

  const closeFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  // Cierra el modal al apretar Esc
  useEffect(() => {
    if (!feedback) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeFeedback();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [feedback, closeFeedback]);

  const isSuccess = feedback?.type === 'success';

  return (
    <FeedbackContext.Provider value={{ showFeedback, closeFeedback }}>
      {children}

      {feedback && (
        <div
          onClick={closeFeedback}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-gray-100 shadow-xl w-full max-w-sm p-6 text-center"
          >
            {/* Ícono */}
            <div
              className={`w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center ${
                isSuccess ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
              }`}
            >
              {isSuccess ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>

            {/* Textos */}
            <h3 className="text-lg font-bold text-gray-900">{feedback.title}</h3>
            {feedback.message && (
              <p className="text-sm text-gray-500 mt-1.5">{feedback.message}</p>
            )}

            {/* Botón OK */}
            <button
              type="button"
              onClick={closeFeedback}
              className={`mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-sm text-white transition-all hover:brightness-90 ${
                isSuccess ? 'bg-brand' : 'bg-red-600'
              }`}
            >
              {feedback.buttonText || 'OK'}
            </button>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error('useFeedback debe usarse dentro de un FeedbackProvider');
  }
  return context;
}