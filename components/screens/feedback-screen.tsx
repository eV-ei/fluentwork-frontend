'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { getFeedback } from '@/lib/api';

interface SessionMetrics {
  clarity: number;
  fluency: number;
  professional: number;
}

interface FeedbackScreenProps {
  onPracticeAgain: () => void;
  onFinish: () => void;
  metrics: SessionMetrics;
  sessionId: string;
}

export function FeedbackScreen({
  onPracticeAgain,
  onFinish,
  metrics,
  sessionId,
}: FeedbackScreenProps) {
  const [feedback, setFeedback] = useState<{
    clarity_score: number;
    fluency_score: number;
    professional_score: number;
    one_improvement: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch feedback from API when component mounts
  useEffect(() => {
    const loadFeedback = async () => {
      if (!sessionId) {
        setIsLoading(false);
        return;
      }

      try {
        const apiFeedback = await getFeedback(sessionId);
        setFeedback(apiFeedback);
      } catch (error) {
        console.error('Failed to load feedback:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFeedback();
  }, [sessionId]);

  // Use API feedback if available, otherwise fallback to metrics prop
  const displayMetrics = feedback
    ? {
        clarity: Math.round(feedback.clarity_score * 10),
        fluency: Math.round(feedback.fluency_score * 10),
        professional: Math.round(feedback.professional_score * 10),
      }
    : metrics;
  const MetricCard = ({ label, value }: { label: string; value: number }) => (
    <div className="bg-card border border-border rounded-lg p-6">
      <p className="text-sm font-medium text-muted-foreground uppercase mb-3">
        {label}
      </p>
      <div className="space-y-2">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-accent transition-all duration-500"
            style={{ width: `${value}%` }}
          />
        </div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 bg-background overflow-y-auto">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Session Complete!
          </h2>
          <p className="text-muted-foreground">
            Great job! Here's your performance breakdown.
          </p>
        </div>

        {/* Metrics Grid */}
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>Analyzing your performance...</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-8">
              <MetricCard label="Clarity" value={displayMetrics.clarity} />
              <MetricCard label="Fluency" value={displayMetrics.fluency} />
              <MetricCard label="Professional" value={displayMetrics.professional} />
            </div>

            {/* Feedback Card */}
            {feedback?.one_improvement && (
              <div className="bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/30 rounded-lg p-6 mb-8">
                <p className="text-xs font-semibold text-accent uppercase mb-3">
                  One Thing to Improve
                </p>
                <p className="text-sm text-foreground leading-relaxed">
                  {feedback.one_improvement}
                </p>
              </div>
            )}
          </>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={onPracticeAgain}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg rounded-xl transition-all duration-200"
          >
            Practice Again
          </Button>
          <Button
            onClick={onFinish}
            variant="outline"
            className="w-full py-6 text-lg rounded-xl transition-all duration-200 hover:bg-muted"
          >
            Finish
          </Button>
        </div>
      </div>
    </div>
  );
}
