'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { config } from '@/lib/config';

export function useAuth() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = () => {
      const saved = localStorage.getItem('isLoggedIn');
      setIsAuthenticated(saved === 'true');
      setIsLoading(false);
    };
    initializeAuth();
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    if (username === config.credentials.username && password === config.credentials.password) {
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('username', username);
      localStorage.setItem('loginTime', String(Date.now()));
      setIsAuthenticated(true);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    localStorage.removeItem('loginTime');
    setIsAuthenticated(false);
    router.push('/');
  }, [router]);

  return useMemo(() => ({ 
    isAuthenticated, 
    login, 
    logout, 
    isLoading 
  }), [isAuthenticated, isLoading, login, logout]);
}
