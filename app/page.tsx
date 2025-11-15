'use client';

import React, { useState, useEffect } from 'react';
import { LandingScreen } from '@/components/screens/landing-screen';
import { PreSessionScreen } from '@/components/screens/pre-session-screen';
import { ConversationScreen } from '@/components/screens/conversation-screen';
import { FeedbackScreen } from '@/components/screens/feedback-screen';
import { SessionState, useSessionState } from '@/hooks/use-session-state';
import { startSession } from '@/lib/api';

type AppScreen = 'landing' | 'pre-session' | 'conversation' | 'feedback';

export default function Page() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('landing');
  const { state, initializeSession, updateMetrics } = useSessionState();
  const [sessionId, setSessionId] = useState<string>('');
  const [helpfulPhrases, setHelpfulPhrases] = useState<string[]>([]);
  const [initialPrompt, setInitialPrompt] = useState<string>('');

  const handleStartPractice = async () => {
    try {
      // Call the real API to start a session
      const response = await startSession();

      setSessionId(response.session_id);
      setHelpfulPhrases(response.helpful_phrases);
      setInitialPrompt(response.initial_prompt);

      initializeSession({
        scenario: response.scenario_description,
        difficulty: 2, // We'll keep this for now, can be enhanced later
        context: "1:1 with your manager"
      });

      setCurrentScreen('pre-session');
    } catch (error) {
      console.error('Failed to start session:', error);
      // Fallback to default if API fails
      initializeSession({
        scenario: "Explain project status",
        difficulty: 2,
        context: "1:1 with your manager"
      });
      setCurrentScreen('pre-session');
    }
  };

  const handleBeginConversation = () => {
    setCurrentScreen('conversation');
  };

  const handleSessionComplete = (metrics: any) => {
    updateMetrics(metrics);
    setCurrentScreen('feedback');
  };

  const handlePracticeAgain = () => {
    initializeSession({
      scenario: "Explain project status",
      difficulty: 2,
      context: "1:1 with your manager"
    });
    setCurrentScreen('pre-session');
  };

  const handleFinish = () => {
    setCurrentScreen('landing');
  };

  return (
    <main className="min-h-screen bg-background text-foreground overflow-hidden">
      {currentScreen === 'landing' && (
        <LandingScreen onStartPractice={handleStartPractice} />
      )}
      {currentScreen === 'pre-session' && (
        <PreSessionScreen
          onBegin={handleBeginConversation}
          scenario={state.currentSession?.scenario || ''}
          difficulty={state.currentSession?.difficulty || 1}
          context={state.currentSession?.context || ''}
          helpfulPhrases={helpfulPhrases}
        />
      )}
      {currentScreen === 'conversation' && (
        <ConversationScreen
          onComplete={handleSessionComplete}
          context={state.currentSession?.context || ''}
          sessionId={sessionId}
          initialPrompt={initialPrompt}
        />
      )}
      {currentScreen === 'feedback' && (
        <FeedbackScreen
          onPracticeAgain={handlePracticeAgain}
          onFinish={handleFinish}
          metrics={state.metrics}
          sessionId={sessionId}
        />
      )}
    </main>
  );
}
