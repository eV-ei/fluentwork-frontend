'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

interface LandingScreenProps {
  onStartPractice: () => void;
}

export function LandingScreen({ onStartPractice }: LandingScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 bg-gradient-to-br from-background to-muted">
      <div className="text-center max-w-md">
        {/* Logo/Title */}
        <div className="mb-4">
          <h1 className="text-5xl font-bold text-primary mb-2">
            FluentWork
          </h1>
          <div className="h-1 w-24 bg-accent mx-auto rounded-full" />
        </div>

        {/* Tagline */}
        <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
          Master workplace English in 5 minutes daily
        </p>

        {/* CTA Button */}
        <Button
          onClick={onStartPractice}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg rounded-xl transition-all duration-200 transform hover:scale-105"
        >
          Start Today's Practice
        </Button>

        {/* Streak Indicator */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <span className="text-2xl">🔥</span>
            <span className="text-sm font-medium">3 day streak</span>
          </div>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
