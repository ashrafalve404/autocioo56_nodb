export const config = {
  api: {
    wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5051/transcript-stream',
  },
  app: {
    name: 'InsureFlow',
    description: 'AI Agent Platform',
  },
  limits: {
    maxInsights: 100,
    maxReconnectAttempts: 5,
    reconnectDelay: 3000,
    wsHeartbeat: 30000,
  },
  credentials: {
    username: 'admin',
    password: 'admin@123',
  },
} as const;

export type Config = typeof config;
