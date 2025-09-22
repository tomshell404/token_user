"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { notificationService, NotificationData } from '@/services/notificationService';
import { authService } from '@/services/authService';

// ✅ Use the correct User type returned by your backend
export interface User {
  id: number;
  email: string;
  full_name: string;
  balance: number;
  phone?: string;
  country?: string;
}
// type Page = 'ai-arbitrage' | 'mining-pool' | 'p2p' | 'options' | 'recharge' | 'fast-trade' | 'lending' | 'live-chat';

type Page = 'home' | 'market' | 'transaction' | 'personal' | 'portfolio' | 'news' | 'ai-arbitrage' | 'mining-pool' | 'p2p' | 'options' | 'recharge' | 'transfer' | 'fast-trade' | 'lending' | 'live-chat';

interface NavigationContextType {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isLoginOpen: boolean;
  setIsLoginOpen: (open: boolean) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (loggedIn: boolean) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  notifications: NotificationData[];
  unreadNotificationCount: number;
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
  logout: () => Promise<void>;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      if (authService.isLoggedIn()) {
        const userData = await authService.validateSession();
        if (userData) {
          setUser(userData); // ✅ userData already matches the User type
          setIsLoggedIn(true);
        }
      }
    };
    checkSession();
  }, []);

  // Load notifications and subscribe to updates
  useEffect(() => {
    const loadNotifications = () => {
      const allNotifications = notificationService.getNotifications();
      const unreadCount = notificationService.getUnreadCount();
      setNotifications(allNotifications);
      setUnreadNotificationCount(unreadCount);
    };

    loadNotifications();

    const unsubscribe = notificationService.onNotificationUpdate((newNotifications) => {
      setNotifications(newNotifications);
      setUnreadNotificationCount(notificationService.getUnreadCount());
    });

    if (isLoggedIn) {
      notificationService.requestPermission();
    }

    return unsubscribe;
  }, [isLoggedIn]);

  // Send welcome notification
  useEffect(() => {
    if (isLoggedIn && user) {
      notificationService.sendSystemUpdate(
        'Welcome Back!',
        `Hi ${user.full_name}, you're now logged in to Token Trade.`
      );
    }
  }, [isLoggedIn, user]);

  const markNotificationAsRead = (id: string) => {
    notificationService.markAsRead(id);
  };

  const clearAllNotifications = () => {
    notificationService.clearAllNotifications();
  };

  const logout = async () => {
    if (typeof window === 'undefined') return;

    try {
      await authService.logout(); // backend + localStorage
      setIsLoggedIn(false);
      setUser(null);
      setCurrentPage('home');
      notificationService.clearAllNotifications();
      notificationService.sendSystemUpdate('Goodbye!', 'You have been successfully logged out.');
      console.log('Logout completed successfully.');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <NavigationContext.Provider value={{
      currentPage,
      setCurrentPage,
      isLoginOpen,
      setIsLoginOpen,
      isLoggedIn,
      setIsLoggedIn,
      user,
      setUser,
      notifications,
      unreadNotificationCount,
      markNotificationAsRead,
      clearAllNotifications,
      logout, // Add logout here
    }}>
      {children}
    </NavigationContext.Provider>

  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
