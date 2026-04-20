export interface Insight {
  type: string;
  phase: string;
  mood: string;
  entities: Record<string, unknown>;
  advice: string;
  raw_text: string;
  timestamp: Date;
}

export interface InsightPayload {
  type: string;
  phase: string;
  mood: string;
  entities: Record<string, unknown>;
  advice: string;
  raw_text: string;
}

export interface ConnectionState {
  status: 'connecting' | 'connected' | 'disconnected' | 'error';
  reconnectAttempts: number;
  lastConnected: Date | null;
}

export interface SessionStats {
  totalInsights: number;
  closingPhase: number;
  objectionPhase: number;
  discoveryPhase: number;
}

export type MoodType = 'interested' | 'positive' | 'frustrated' | 'negative' | 'neutral';
export type PhaseType = 'Hook' | 'Discovery' | 'Objection' | 'Closing';
