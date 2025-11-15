/**
 * FluentWork API Service
 * Handles all communication with the Railway backend
 */

const API_BASE_URL = 'https://web-production-d7778.up.railway.app';

export interface StartSessionResponse {
  session_id: string;
  scenario_description: string;
  initial_prompt: string;
  helpful_phrases: string[];
}

export interface SpeechToTextResponse {
  transcribed_text: string;
  confidence_score?: number;
}

export interface ManagerResponseResponse {
  manager_response: string;
  should_end_session: boolean;
}

export interface FeedbackResponse {
  clarity_score: number;
  fluency_score: number;
  professional_score: number;
  one_improvement: string;
}

export interface UserProgressResponse {
  sessions_completed: number;
  current_level: string;
  streak: number;
}

/**
 * Start a new practice session
 */
export async function startSession(): Promise<StartSessionResponse> {
  const response = await fetch(`${API_BASE_URL}/start-session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to start session: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Convert audio to text using Whisper API
 */
export async function speechToText(audioBase64: string): Promise<SpeechToTextResponse> {
  const response = await fetch(`${API_BASE_URL}/speech-to-text`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      audio_base64: audioBase64,
    }),
  });

  if (!response.ok) {
    throw new Error(`Speech-to-text failed: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get AI manager's response to user message
 */
export async function getManagerResponse(
  sessionId: string,
  userMessage: string
): Promise<ManagerResponseResponse> {
  const response = await fetch(`${API_BASE_URL}/get-manager-response`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      session_id: sessionId,
      user_message: userMessage,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to get manager response: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get feedback for completed session
 */
export async function getFeedback(sessionId: string): Promise<FeedbackResponse> {
  const response = await fetch(
    `${API_BASE_URL}/get-feedback?session_id=${sessionId}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to get feedback: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get user progress stats
 */
export async function getUserProgress(): Promise<UserProgressResponse> {
  const response = await fetch(`${API_BASE_URL}/user-progress`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get user progress: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Convert audio blob to base64 string
 */
export function audioBlobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      // Remove data URL prefix (data:audio/wav;base64,)
      const base64Data = base64.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
