'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { config } from '@/lib/config';
import { Insight, InsightPayload, ConnectionState } from '@/lib/types';

interface UseWebSocketReturn {
  insights: Insight[];
  connectionState: ConnectionState;
  clearInsights: () => void;
}

export function useWebSocket(): UseWebSocketReturn {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [connectionState, setConnectionState] = useState<ConnectionState>({
    status: 'disconnected',
    reconnectAttempts: 0,
    lastConnected: null,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const connectFnRef = useRef<() => void>(() => {});

  const clearInsights = useCallback(() => {
    setInsights([]);
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setConnectionState(prev => ({ ...prev, status: 'connecting' }));

    try {
      const ws = new WebSocket(config.api.wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionState({
          status: 'connected',
          reconnectAttempts: 0,
          lastConnected: new Date(),
        });
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const data: InsightPayload = JSON.parse(event.data);
          const insight: Insight = {
            ...data,
            timestamp: new Date(),
          };

          setInsights(prev => {
            const newInsights = [...prev, insight];
            if (newInsights.length > config.limits.maxInsights) {
              return newInsights.slice(-config.limits.maxInsights);
            }
            return newInsights;
          });
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      ws.onclose = () => {
        setConnectionState(prev => ({ ...prev, status: 'disconnected' }));
        
        if (reconnectAttemptsRef.current < config.limits.maxReconnectAttempts) {
          reconnectAttemptsRef.current += 1;
          const delay = config.limits.reconnectDelay * Math.min(reconnectAttemptsRef.current, 3);
          
          setConnectionState(prev => ({
            ...prev,
            reconnectAttempts: reconnectAttemptsRef.current,
          }));

          reconnectTimeoutRef.current = setTimeout(() => {
            connectFnRef.current();
          }, delay);
        }
      };

      ws.onerror = () => {
        setConnectionState(prev => ({ ...prev, status: 'error' }));
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      setConnectionState(prev => ({ ...prev, status: 'error' }));
    }
  }, []);

  useEffect(() => {
    connectFnRef.current = connect;
  }, [connect]);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return useMemo(() => ({ 
    insights, 
    connectionState, 
    clearInsights 
  }), [insights, connectionState, clearInsights]);
}
