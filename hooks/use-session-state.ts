import { useState, useCallback } from 'react';

export interface SessionMetrics {
  clarity: number;
  fluency: number;
  professional: number;
}

export interface Feedback {
  userPhrase: string;
  suggestedPhrase: string;
}

export interface CurrentSession {
  scenario: string;
  difficulty: number;
  context: string;
  startTime?: number;
  endTime?: number;
}

export interface SessionState {
  streak: number;
  currentSession: CurrentSession | null;
  metrics: SessionMetrics;
  feedback: Feedback | null;
  conversationHistory: Array<{ speaker: 'manager' | 'user'; message: string }>;
}

const initialState: SessionState = {
  streak: 0,
  currentSession: null,
  metrics: {
    clarity: 0,
    fluency: 0,
    professional: 0,
  },
  feedback: null,
  conversationHistory: [],
};

export function useSessionState() {
  const [state, setState] = useState<SessionState>(() => {
    // Load from localStorage if available
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fluentwork-session');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return initialState;
        }
      }
    }
    return initialState;
  });

  const initializeSession = useCallback((session: Omit<CurrentSession, 'startTime' | 'endTime'>) => {
    setState((prev) => ({
      ...prev,
      currentSession: {
        ...session,
        startTime: Date.now(),
      },
      conversationHistory: [
        {
          speaker: 'manager',
          message: 'Hi! I have a few minutes. Can you give me a quick update on your project status?',
        }
      ],
    }));
  }, []);

  const updateMetrics = useCallback((metrics: SessionMetrics) => {
    setState((prev) => ({
      ...prev,
      metrics,
      feedback: {
        userPhrase: 'We completed the API integration',
        suggestedPhrase: 'We have successfully completed the API integration and are now testing it',
      },
      currentSession: prev.currentSession ? {
        ...prev.currentSession,
        endTime: Date.now(),
      } : null,
    }));

    // Update localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('fluentwork-session', JSON.stringify(state));
    }
  }, [state]);

  const addMessage = useCallback((speaker: 'manager' | 'user', message: string) => {
    setState((prev) => ({
      ...prev,
      conversationHistory: [...prev.conversationHistory, { speaker, message }],
    }));
  }, []);

  const updateStreak = useCallback((days: number) => {
    setState((prev) => ({
      ...prev,
      streak: days,
    }));

    if (typeof window !== 'undefined') {
      localStorage.setItem('fluentwork-session', JSON.stringify(state));
    }
  }, [state]);

  return {
    state,
    initializeSession,
    updateMetrics,
    addMessage,
    updateStreak,
  };
}
