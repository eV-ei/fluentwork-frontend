'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

interface PreSessionScreenProps {
  onBegin: () => void;
  scenario: string;
  difficulty: number;
  context: string;
  helpfulPhrases?: string[];
}

export function PreSessionScreen({
  onBegin,
  scenario,
  difficulty,
  context,
  helpfulPhrases = [],
}: PreSessionScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 bg-background">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground">
            Get Ready for Your Practice
          </h2>
          <p className="text-muted-foreground mt-2">
            You have 5 minutes for this session
          </p>
        </div>

        {/* Context Card */}
        <div className="bg-card border border-border rounded-xl p-6 mb-6">
          <p className="text-sm font-medium text-muted-foreground uppercase mb-2">
            Scenario
          </p>
          <p className="text-lg font-semibold text-foreground mb-4">
            {context}
          </p>
          <p className="text-sm text-muted-foreground">
            {scenario}
          </p>
        </div>

        {/* Difficulty Indicator */}
        <div className="mb-8">
          <p className="text-sm font-medium text-muted-foreground uppercase mb-3">
            Difficulty
          </p>
          <div className="flex gap-2">
            {[1, 2, 3].map((level) => (
              <div
                key={level}
                className={`w-3 h-3 rounded-full transition-colors ${
                  level <= difficulty ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Helpful Phrases */}
        {helpfulPhrases.length > 0 && (
          <div className="mb-8 bg-card border border-border rounded-xl p-6">
            <p className="text-sm font-medium text-muted-foreground uppercase mb-3">
              Helpful Phrases
            </p>
            <ul className="space-y-2">
              {helpfulPhrases.map((phrase, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-foreground">{phrase}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Begin Button */}
        <Button
          onClick={onBegin}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg rounded-xl transition-all duration-200 transform hover:scale-105"
        >
          Begin Conversation
        </Button>

        {/* Tips */}
        <div className="mt-8 p-4 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            Tip: Speak naturally and don't worry about perfection. You'll receive feedback after the session.
          </p>
        </div>
      </div>
    </div>
  );
}
