'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { speechToText, getManagerResponse, audioBlobToBase64 } from '@/lib/api';

interface Message {
  speaker: 'manager' | 'user';
  message: string;
}

interface ConversationScreenProps {
  onComplete: (metrics: any) => void;
  context: string;
  sessionId: string;
  initialPrompt: string;
}

export function ConversationScreen({
  onComplete,
  context,
  sessionId,
  initialPrompt,
}: ConversationScreenProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      speaker: 'manager',
      message: initialPrompt || 'Hi! I have a few minutes. Can you give me a quick update on your project status?',
    },
  ]);
  const [sessionTime, setSessionTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const { isRecording, startRecording, stopRecording, reset } = useAudioRecorder();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer for session
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSessionTime((prev) => {
        if (prev >= 300) {
          // 5 minutes
          handleSessionEnd();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleRecordStart = async () => {
    await startRecording();
  };

  const handleRecordStop = async () => {
    setIsProcessing(true);
    const audioBlob = await stopRecording();

    if (audioBlob) {
      try {
        // Convert audio to base64
        const audioBase64 = await audioBlobToBase64(audioBlob);

        // Call speech-to-text API
        const transcription = await speechToText(audioBase64);
        const userMessage = transcription.transcribed_text;

        // Add user message to UI
        setMessages((prev) => [
          ...prev,
          {
            speaker: 'user',
            message: userMessage,
          },
        ]);

        // Get AI manager response
        const response = await getManagerResponse(sessionId, userMessage);

        // Add manager response to UI
        setMessages((prev) => [
          ...prev,
          {
            speaker: 'manager',
            message: response.manager_response,
          },
        ]);

        // Check if session should end
        if (response.should_end_session) {
          setTimeout(() => {
            handleSessionEnd();
          }, 2000);
        }

        setIsProcessing(false);
      } catch (error) {
        console.error('Error processing audio:', error);
        // Fallback: add error message
        setMessages((prev) => [
          ...prev,
          {
            speaker: 'user',
            message: '[Audio processing failed. Please try again.]',
          },
        ]);
        setIsProcessing(false);
      }
    } else {
      setIsProcessing(false);
    }
  };

  const handleSessionEnd = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    reset();

    // Simulate metrics
    onComplete({
      clarity: 78,
      fluency: 82,
      professional: 85,
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header with Timer */}
      <div className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <h2 className="text-lg font-semibold text-foreground">
          {context}
        </h2>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="text-sm font-medium">
            {formatTime(sessionTime)} / 5:00
          </span>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.speaker === 'manager' ? 'justify-start' : 'justify-end'}`}
          >
            <div
              className={`max-w-xs px-4 py-3 rounded-lg ${
                msg.speaker === 'manager'
                  ? 'bg-muted text-muted-foreground'
                  : 'bg-primary text-primary-foreground'
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.message}</p>
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-muted text-muted-foreground px-4 py-3 rounded-lg">
              <p className="text-sm flex items-center gap-2">
                <span className="inline-block animate-spin">⟳</span>
                Thinking...
              </p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Recording Controls */}
      <div className="bg-card border-t border-border px-6 py-8 sticky bottom-0">
        <div className="flex flex-col items-center gap-4">
          {/* Recording Button */}
          <button
            onClick={isRecording ? handleRecordStop : handleRecordStart}
            disabled={isProcessing}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 transform ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600 scale-110 animate-pulse'
                : 'bg-primary hover:bg-primary/90 hover:scale-105'
            } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isRecording ? (
              <span className="text-white text-2xl">⏹</span>
            ) : (
              <span className="text-white text-2xl">🎤</span>
            )}
          </button>

          {/* Status Text */}
          <p className="text-sm text-muted-foreground text-center">
            {isRecording
              ? 'Release to send'
              : isProcessing
              ? 'Processing...'
              : 'Hold to speak'}
          </p>
        </div>
      </div>
    </div>
  );
}
