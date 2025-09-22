export interface NotificationData {
  id: string;
  type: 'price_alert' | 'trade_update' | 'portfolio_update' | 'market_news' | 'system';
  title: string;
  message: string;
  icon?: string;
  priority: 'low' | 'medium' | 'high';
  timestamp: string;
  isRead: boolean;
  actionUrl?: string;
  data?: any;
}

export interface NotificationSettings {
  priceAlerts: boolean;
  tradeUpdates: boolean;
  portfolioUpdates: boolean;
  marketNews: boolean;
  systemUpdates: boolean;
  browserNotifications: boolean;
  soundEnabled: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
}

class NotificationService {
  private notifications: NotificationData[] = [];
  private settings: NotificationSettings;
  private updateCallbacks: Array<(notifications: NotificationData[]) => void> = [];
  private permissionGranted = false;

  constructor() {
    this.settings = this.getDefaultSettings();

    if (typeof window !== 'undefined') {
      this.settings = this.loadSettings();
      this.loadNotifications();
      this.requestPermission();
    }
  }

  // Permission Management
  async requestPermission(): Promise<boolean> {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      this.permissionGranted = permission === 'granted';
      return this.permissionGranted;
    }
    return false;
  }

  // Core Notification Methods
  async sendNotification(
    notification: Omit<NotificationData, 'id' | 'timestamp' | 'isRead'>
  ): Promise<void> {
    const newNotification: NotificationData = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      isRead: false,
    };

    this.notifications.unshift(newNotification);
    this.saveNotifications();

    if (!this.isNotificationTypeEnabled(notification.type)) return;
    if (this.isQuietHours()) return;

    if (
      typeof window !== 'undefined' &&
      this.settings.browserNotifications &&
      this.permissionGranted
    ) {
      this.sendBrowserNotification(newNotification);
    }

    if (this.settings.soundEnabled && typeof window !== 'undefined') {
      this.playNotificationSound(notification.priority);
    }

    this.notifyUpdateCallbacks();
  }

  private sendBrowserNotification(notification: NotificationData): void {
    if (typeof window === 'undefined' || !this.permissionGranted) return;

    const browserNotification = new Notification(notification.title, {
      body: notification.message,
      icon: notification.icon || '/favicon.ico',
      badge: '/favicon.ico',
      tag: notification.type,
      requireInteraction: notification.priority === 'high',
    });

    browserNotification.onclick = () => {
      window.focus();
      if (notification.actionUrl) {
        window.location.href = notification.actionUrl;
      }
      browserNotification.close();
    };

    const autoCloseDelay = notification.priority === 'high' ? 10000 : 5000;
    setTimeout(() => browserNotification.close(), autoCloseDelay);
  }

  private playNotificationSound(priority: 'low' | 'medium' | 'high'): void {
    try {
      const audio = new Audio();
      audio.src =
        'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSmO2++7eSIFLYDO89+HRAgWZ7/v5Z1QExFKouL1umMfBTeN';
      audio.volume = 0.3;
      audio.play().catch(() => {});
    } catch (error) {
      console.warn('Could not play notification sound:', error);
    }
  }

  // Specialized Notification Methods (unchanged)
  async sendPriceAlert(symbol: string, currentPrice: number, targetPrice: number, condition: 'above' | 'below') {
    await this.sendNotification({
      type: 'price_alert',
      title: `Price Alert: ${symbol}`,
      message: `${symbol} is now ${condition} $${targetPrice.toFixed(2)}. Current price: $${currentPrice.toFixed(2)}`,
      priority: 'high',
      data: { symbol, currentPrice, targetPrice, condition },
    });
  }

  async sendTradeUpdate(type: 'buy' | 'sell', symbol: string, amount: number, price: number) {
    await this.sendNotification({
      type: 'trade_update',
      title: `Trade Executed: ${type.toUpperCase()} ${symbol}`,
      message: `Successfully ${type === 'buy' ? 'bought' : 'sold'} ${amount} ${symbol} at $${price.toFixed(2)}`,
      priority: 'medium',
      data: { type, symbol, amount, price },
    });
  }

  async sendPortfolioUpdate(totalValue: number, change: number, changePercent: number) {
    const isPositive = change >= 0;
    await this.sendNotification({
      type: 'portfolio_update',
      title: 'Portfolio Update',
      message: `Portfolio value: $${totalValue.toFixed(2)} (${isPositive ? '+' : ''}${change.toFixed(2)}, ${isPositive ? '+' : ''}${changePercent.toFixed(2)}%)`,
      priority: 'low',
      data: { totalValue, change, changePercent },
    });
  }

  async sendMarketNews(title: string, summary: string, url?: string) {
    await this.sendNotification({
      type: 'market_news',
      title: `Market News: ${title}`,
      message: summary,
      priority: 'low',
      actionUrl: url,
    });
  }

  async sendSystemUpdate(title: string, message: string) {
    await this.sendNotification({
      type: 'system',
      title,
      message,
      priority: 'medium',
    });
  }

  // Notification Management
  markAsRead(id: string) {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.isRead = true;
      this.saveNotifications();
      this.notifyUpdateCallbacks();
    }
  }

  markAllAsRead() {
    this.notifications.forEach(n => (n.isRead = true));
    this.saveNotifications();
    this.notifyUpdateCallbacks();
  }

  deleteNotification(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.saveNotifications();
    this.notifyUpdateCallbacks();
  }

  clearAllNotifications() {
    this.notifications = [];
    this.saveNotifications();
    this.notifyUpdateCallbacks();
  }

  getNotifications(filter?: { type?: NotificationData['type']; unreadOnly?: boolean; limit?: number }) {
    let filtered = [...this.notifications];
    if (filter?.type) filtered = filtered.filter(n => n.type === filter.type);
    if (filter?.unreadOnly) filtered = filtered.filter(n => !n.isRead);
    if (filter?.limit) filtered = filtered.slice(0, filter.limit);
    return filtered;
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
  }

  // Settings
  updateSettings(newSettings: Partial<NotificationSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    this.saveSettings();
  }

  getSettings(): NotificationSettings {
    return { ...this.settings };
  }

  private isNotificationTypeEnabled(type: NotificationData['type']): boolean {
    switch (type) {
      case 'price_alert': return this.settings.priceAlerts;
      case 'trade_update': return this.settings.tradeUpdates;
      case 'portfolio_update': return this.settings.portfolioUpdates;
      case 'market_news': return this.settings.marketNews;
      case 'system': return this.settings.systemUpdates;
      default: return true;
    }
  }

  private isQuietHours(): boolean {
    if (!this.settings.quietHours.enabled) return false;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [startHour, startMin] = this.settings.quietHours.start.split(':').map(Number);
    const [endHour, endMin] = this.settings.quietHours.end.split(':').map(Number);

    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;

    return startTime <= endTime
      ? currentTime >= startTime && currentTime <= endTime
      : currentTime >= startTime || currentTime <= endTime;
  }

  private loadSettings(): NotificationSettings {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('token-trade-notification-settings');
      if (saved) return { ...this.getDefaultSettings(), ...JSON.parse(saved) };
    }
    return this.getDefaultSettings();
  }

  private getDefaultSettings(): NotificationSettings {
    return {
      priceAlerts: true,
      tradeUpdates: true,
      portfolioUpdates: false,
      marketNews: true,
      systemUpdates: true,
      browserNotifications: true,
      soundEnabled: true,
      quietHours: { enabled: false, start: '22:00', end: '08:00' },
    };
  }

  private saveSettings() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token-trade-notification-settings', JSON.stringify(this.settings));
    }
  }

  private loadNotifications() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('token-trade-notifications');
      if (saved) {
        this.notifications = JSON.parse(saved);
        const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
        this.notifications = this.notifications.filter(n => new Date(n.timestamp).getTime() > cutoff);
      }
    }
  }

  private saveNotifications() {
    if (typeof window !== 'undefined') {
      const toSave = this.notifications.slice(0, 100);
      localStorage.setItem('token-trade-notifications', JSON.stringify(toSave));
    }
  }

  // Subscription Management
  onNotificationUpdate(callback: (notifications: NotificationData[]) => void) {
    this.updateCallbacks.push(callback);
    return () => {
      this.updateCallbacks = this.updateCallbacks.filter(cb => cb !== callback);
    };
  }

  private notifyUpdateCallbacks() {
    this.updateCallbacks.forEach(cb => cb(this.notifications));
  }

  async sendTestNotification() {
    await this.sendNotification({
      type: 'system',
      title: 'Test Notification',
      message: 'This is a test notification to verify the system is working.',
      priority: 'medium',
    });
  }
}

// Export singleton safely
export const notificationService =
  typeof window !== 'undefined' ? new NotificationService() : ({} as NotificationService);
