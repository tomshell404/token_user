import axios from 'axios';

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  content: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  source: string;
  author?: string;
  category: 'bitcoin' | 'ethereum' | 'altcoin' | 'defi' | 'nft' | 'regulation' | 'market' | 'technology';
  sentiment: 'positive' | 'negative' | 'neutral';
  tags: string[];
  readTime: number;
}

export interface MarketInsight {
  id: string;
  title: string;
  insight: string;
  impact: 'bullish' | 'bearish' | 'neutral';
  confidence: number; // 0-100
  timeframe: 'short' | 'medium' | 'long';
  relatedCoins: string[];
  timestamp: string;
}

class NewsService {
  private articles: NewsArticle[] = [];
  private insights: MarketInsight[] = [];
  private updateCallbacks: Array<(articles: NewsArticle[]) => void> = [];
  private insightCallbacks: Array<(insights: MarketInsight[]) => void> = [];

  constructor() {
    this.loadCachedData();
    this.initializeMockData();
  }

  // Fetch cryptocurrency news (in production, would use real news APIs)
  async fetchNews(category?: string, limit = 20): Promise<NewsArticle[]> {
    try {
      // In a real app, you'd use APIs like:
      // - CryptoNews API
      // - NewsAPI with crypto keywords
      // - CoinGecko news endpoints
      // - Crypto-specific news services

      // For now, we'll generate realistic mock data
      const mockNews = this.generateMockNews(limit);
      this.articles = mockNews;
      this.cacheData();
      this.notifyNewsCallbacks();
      return mockNews;
    } catch (error) {
      console.error('Error fetching news:', error);
      return this.articles;
    }
  }

  // Generate market insights based on news sentiment and trends
  async generateMarketInsights(): Promise<MarketInsight[]> {
    try {
      const insights = this.analyzeTrends();
      this.insights = insights;
      this.notifyInsightCallbacks();
      return insights;
    } catch (error) {
      console.error('Error generating insights:', error);
      return this.insights;
    }
  }

  // Get news by category
  getNewsByCategory(category: string): NewsArticle[] {
    return this.articles.filter(article =>
      article.category === category ||
      article.tags.includes(category.toLowerCase())
    );
  }

  // Search news
  searchNews(query: string): NewsArticle[] {
    const lowercaseQuery = query.toLowerCase();
    return this.articles.filter(article =>
      article.title.toLowerCase().includes(lowercaseQuery) ||
      article.description.toLowerCase().includes(lowercaseQuery) ||
      article.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }

  // Get trending topics
  getTrendingTopics(): { topic: string; count: number; sentiment: string }[] {
    const topicCounts: { [key: string]: { count: number; sentiment: string[] } } = {};

    this.articles.forEach(article => {
      article.tags.forEach(tag => {
        if (!topicCounts[tag]) {
          topicCounts[tag] = { count: 0, sentiment: [] };
        }
        topicCounts[tag].count++;
        topicCounts[tag].sentiment.push(article.sentiment);
      });
    });

    return Object.entries(topicCounts)
      .map(([topic, data]) => {
        const positiveSentiment = data.sentiment.filter(s => s === 'positive').length;
        const totalSentiment = data.sentiment.length;
        const sentimentRatio = positiveSentiment / totalSentiment;

        return {
          topic,
          count: data.count,
          sentiment: sentimentRatio > 0.6 ? 'positive' : sentimentRatio < 0.4 ? 'negative' : 'neutral'
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  // Get market sentiment summary
  getMarketSentiment(): { positive: number; negative: number; neutral: number } {
    const total = this.articles.length;
    if (total === 0) return { positive: 0, negative: 0, neutral: 0 };

    const positive = this.articles.filter(a => a.sentiment === 'positive').length;
    const negative = this.articles.filter(a => a.sentiment === 'negative').length;
    const neutral = this.articles.filter(a => a.sentiment === 'neutral').length;

    return {
      positive: Math.round((positive / total) * 100),
      negative: Math.round((negative / total) * 100),
      neutral: Math.round((neutral / total) * 100)
    };
  }

  // Private methods for mock data generation
  private generateMockNews(limit: number): NewsArticle[] {
    const mockNews: NewsArticle[] = [];
    const categories: NewsArticle['category'][] = ['bitcoin', 'ethereum', 'altcoin', 'defi', 'nft', 'regulation', 'market', 'technology'];
    const sentiments: NewsArticle['sentiment'][] = ['positive', 'negative', 'neutral'];

    const newsTemplates = [
      {
        title: "Bitcoin Reaches New All-Time High as Institutional Adoption Grows",
        description: "Major corporations continue to add Bitcoin to their treasury reserves, driving unprecedented price growth.",
        category: 'bitcoin' as const,
        tags: ['bitcoin', 'institutional', 'price', 'adoption'],
        sentiment: 'positive' as const
      },
      {
        title: "Ethereum 2.0 Staking Rewards Attract Major Validators",
        description: "The Ethereum network sees increased staking participation as rewards incentivize long-term holding.",
        category: 'ethereum' as const,
        tags: ['ethereum', 'staking', 'eth2', 'validators'],
        sentiment: 'positive' as const
      },
      {
        title: "DeFi Protocol Launches Revolutionary Yield Farming Strategy",
        description: "New automated market maker introduces innovative liquidity mining rewards for users.",
        category: 'defi' as const,
        tags: ['defi', 'yield farming', 'amm', 'liquidity'],
        sentiment: 'positive' as const
      },
      {
        title: "Regulatory Clarity Boosts Cryptocurrency Market Confidence",
        description: "Clear guidelines from financial authorities provide much-needed certainty for crypto investors.",
        category: 'regulation' as const,
        tags: ['regulation', 'compliance', 'government', 'legal'],
        sentiment: 'positive' as const
      },
      {
        title: "NFT Marketplace Sees Record Trading Volume This Quarter",
        description: "Digital art and collectibles continue to gain mainstream adoption with celebrity endorsements.",
        category: 'nft' as const,
        tags: ['nft', 'marketplace', 'digital art', 'trading'],
        sentiment: 'positive' as const
      },
      {
        title: "Market Correction Presents Buying Opportunity for Long-term Investors",
        description: "Analysts suggest current price levels offer attractive entry points for quality cryptocurrencies.",
        category: 'market' as const,
        tags: ['market', 'correction', 'buying opportunity', 'analysis'],
        sentiment: 'neutral' as const
      },
      {
        title: "Security Breach Highlights Importance of Cold Storage",
        description: "Recent exchange hack reminds users about the critical importance of self-custody solutions.",
        category: 'technology' as const,
        tags: ['security', 'cold storage', 'exchange', 'safety'],
        sentiment: 'negative' as const
      },
      {
        title: "New Layer 2 Solution Promises 100x Faster Transactions",
        description: "Breakthrough scaling technology could revolutionize blockchain transaction processing speeds.",
        category: 'technology' as const,
        tags: ['layer 2', 'scaling', 'transactions', 'blockchain'],
        sentiment: 'positive' as const
      }
    ];

    for (let i = 0; i < limit; i++) {
      const template = newsTemplates[i % newsTemplates.length];
      const randomCategory = categories[Math.floor(Math.random() * categories.length)];
      const randomSentiment = sentiments[Math.floor(Math.random() * sentiments.length)];

      mockNews.push({
        id: `news-${i}`,
        title: template.title,
        description: template.description,
        content: `${template.description}\n\nThis is a detailed analysis of the current market situation. The cryptocurrency market continues to evolve rapidly with new developments emerging daily. Investors are advised to conduct their own research and consider their risk tolerance before making investment decisions.\n\nKey factors to consider include market volatility, regulatory developments, technological advances, and adoption trends. The long-term outlook remains optimistic as blockchain technology continues to mature and gain acceptance across various industries.`,
        url: `https://cryptonews.example.com/article-${i}`,
        // imageUrl: `https://picsum.photos/seed/news-${i}/400/200`,
        


        publishedAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000 * 7).toISOString(), // Random time in last 7 days
        source: ['CryptoDailyNews', 'BlockchainToday', 'CoinTelegraph', 'CryptoInsider'][Math.floor(Math.random() * 4)],
        author: ['Sarah Johnson', 'Michael Chen', 'Alex Rodriguez', 'Emma Thompson'][Math.floor(Math.random() * 4)],
        category: i < newsTemplates.length ? template.category : randomCategory,
        sentiment: i < newsTemplates.length ? template.sentiment : randomSentiment,
        tags: i < newsTemplates.length ? template.tags : ['crypto', 'blockchain', 'news'],
        readTime: Math.floor(Math.random() * 5) + 2 // 2-6 minutes
      });
    }

    return mockNews.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }

  private analyzeTrends(): MarketInsight[] {
    const insights: MarketInsight[] = [];
    const sentiment = this.getMarketSentiment();

    // Generate insights based on sentiment analysis
    if (sentiment.positive > 60) {
      insights.push({
        id: 'insight-bullish',
        title: 'Bullish Market Sentiment Detected',
        insight: `Market sentiment is strongly positive with ${sentiment.positive}% of recent news showing bullish indicators. This suggests potential upward price momentum in the coming weeks.`,
        impact: 'bullish',
        confidence: Math.min(sentiment.positive + 20, 95),
        timeframe: 'short',
        relatedCoins: ['BTC', 'ETH', 'ADA'],
        timestamp: new Date().toISOString()
      });
    }

    if (sentiment.negative > 50) {
      insights.push({
        id: 'insight-bearish',
        title: 'Caution: Negative Sentiment Rising',
        insight: `${sentiment.negative}% of recent news shows bearish sentiment. Investors should consider risk management strategies and avoid overleveraging positions.`,
        impact: 'bearish',
        confidence: sentiment.negative + 10,
        timeframe: 'short',
        relatedCoins: ['BTC', 'ETH'],
        timestamp: new Date().toISOString()
      });
    }

    // Add trend-based insights
    const trendingTopics = this.getTrendingTopics();
    if (trendingTopics.length > 0) {
      const topTrend = trendingTopics[0];
      insights.push({
        id: 'insight-trending',
        title: `"${topTrend.topic}" Trending in Crypto News`,
        insight: `${topTrend.topic} has appeared in ${topTrend.count} recent articles with ${topTrend.sentiment} sentiment. This topic is gaining significant attention in the crypto community.`,
        impact: topTrend.sentiment === 'positive' ? 'bullish' : topTrend.sentiment === 'negative' ? 'bearish' : 'neutral',
        confidence: Math.min(topTrend.count * 10, 85),
        timeframe: 'medium',
        relatedCoins: this.getRelatedCoinsForTopic(topTrend.topic),
        timestamp: new Date().toISOString()
      });
    }

    return insights;
  }

  private getRelatedCoinsForTopic(topic: string): string[] {
    const topicCoinMap: { [key: string]: string[] } = {
      'bitcoin': ['BTC'],
      'ethereum': ['ETH'],
      'defi': ['ETH', 'UNI', 'AAVE', 'COMP'],
      'nft': ['ETH', 'SOL', 'MATIC'],
      'regulation': ['BTC', 'ETH', 'XRP'],
      'staking': ['ETH', 'ADA', 'DOT'],
      'layer2': ['ETH', 'MATIC', 'ARB'],
      'altcoin': ['ADA', 'SOL', 'DOT', 'AVAX']
    };

    return topicCoinMap[topic.toLowerCase()] || ['BTC', 'ETH'];
  }

  private initializeMockData(): void {
    if (this.articles.length === 0) {
      this.fetchNews();
    }
    this.generateMarketInsights();
  }

  private cacheData(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('crypto-news', JSON.stringify({
        articles: this.articles,
        insights: this.insights,
        timestamp: Date.now()
      }));
    }
  }

  private loadCachedData(): void {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('crypto-news');
      if (cached) {
        try {
          const data = JSON.parse(cached);
          const isStale = Date.now() - data.timestamp > 30 * 60 * 1000; // 30 minutes

          if (!isStale && data.articles && data.insights) {
            this.articles = data.articles;
            this.insights = data.insights;
          }
        } catch (error) {
          console.error('Error loading cached news:', error);
        }
      }
    }
  }

  // Subscription methods
  onNewsUpdate(callback: (articles: NewsArticle[]) => void): () => void {
    this.updateCallbacks.push(callback);
    return () => {
      this.updateCallbacks = this.updateCallbacks.filter(cb => cb !== callback);
    };
  }

  onInsightsUpdate(callback: (insights: MarketInsight[]) => void): () => void {
    this.insightCallbacks.push(callback);
    return () => {
      this.insightCallbacks = this.insightCallbacks.filter(cb => cb !== callback);
    };
  }

  private notifyNewsCallbacks(): void {
    this.updateCallbacks.forEach(callback => callback(this.articles));
  }

  private notifyInsightCallbacks(): void {
    this.insightCallbacks.forEach(callback => callback(this.insights));
  }

  // Public getters
  getArticles(): NewsArticle[] {
    return this.articles;
  }

  getInsights(): MarketInsight[] {
    return this.insights;
  }

  // Auto-refresh functionality
  startAutoRefresh(interval = 15 * 60 * 1000): void { // 15 minutes
    setInterval(() => {
      this.fetchNews();
      this.generateMarketInsights();
    }, interval);
  }
}

export const newsService = new NewsService();
