"use client";

import { useState, useEffect } from 'react';
import { newsService, NewsArticle, MarketInsight } from '@/services/newsService';
import { useTheme } from './ThemeProvider';

const categories = [
  { key: 'all', label: 'All News', emoji: '📰' },
  { key: 'bitcoin', label: 'Bitcoin', emoji: '₿' },
  { key: 'ethereum', label: 'Ethereum', emoji: 'Ξ' },
  { key: 'defi', label: 'DeFi', emoji: '🏦' },
  { key: 'nft', label: 'NFTs', emoji: '🎨' },
  { key: 'regulation', label: 'Regulation', emoji: '⚖️' },
  { key: 'market', label: 'Market', emoji: '📈' },
  { key: 'technology', label: 'Tech', emoji: '⚡' }
];

export default function NewsPage() {
  const { isDarkMode } = useTheme();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [insights, setInsights] = useState<MarketInsight[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  useEffect(() => {
    loadNewsData();

    // Subscribe to news updates
    const unsubscribeNews = newsService.onNewsUpdate((newArticles) => {
      setArticles(newArticles);
    });

    const unsubscribeInsights = newsService.onInsightsUpdate((newInsights) => {
      setInsights(newInsights);
    });

    // Start auto-refresh
    newsService.startAutoRefresh();

    return () => {
      unsubscribeNews();
      unsubscribeInsights();
    };
  }, []);

  const loadNewsData = async () => {
    setIsLoading(true);
    try {
      await newsService.fetchNews();
      await newsService.generateMarketInsights();
      setArticles(newsService.getArticles());
      setInsights(newsService.getInsights());
    } catch (error) {
      console.error('Error loading news:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredArticles = articles.filter(article => {
    const matchesCategory = selectedCategory === 'all' ||
      article.category === selectedCategory ||
      article.tags.includes(selectedCategory);

    const matchesSearch = !searchTerm ||
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const marketSentiment = newsService.getMarketSentiment();
  const trendingTopics = newsService.getTrendingTopics();

  const formatTimeAgo = (timestamp: string) => {
    const now = Date.now();
    const articleTime = new Date(timestamp).getTime();
    const diffInMinutes = Math.floor((now - articleTime) / (1000 * 60));

    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20';
      case 'negative': return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20';
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'bullish': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20';
      case 'bearish': return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20';
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700';
    }
  };

  if (selectedArticle) {
    return (
      <div className="flex-1 px-4 py-6">
        {/* Article Header */}
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={() => setSelectedArticle(null)}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
          >
            ← Back to News
          </button>
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${getSentimentColor(selectedArticle.sentiment)}`}>
            {selectedArticle.sentiment}
          </div>
        </div>

        {/* Article Content */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
{selectedArticle.imageUrl && (
  <img
    src={selectedArticle.imageUrl}
    alt={selectedArticle.title}
    className="aspect-video w-full object-cover bg-gray-200 dark:bg-gray-700"
  />
)}


          <div className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-medium text-yellow-600 dark:text-yellow-400">
                {selectedArticle.source}
              </span>
              <span className="text-gray-400">•</span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {formatTimeAgo(selectedArticle.publishedAt)}
              </span>
              <span className="text-gray-400">•</span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {selectedArticle.readTime} min read
              </span>
            </div>

            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              {selectedArticle.title}
            </h1>

            <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
              {selectedArticle.description}
            </p>

            <div className="prose prose-gray dark:prose-invert max-w-none">
              {selectedArticle.content.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-4">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex flex-wrap gap-2">
                {selectedArticle.tags.map(tag => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 px-4 py-6">
      {/* Header */}
      <div className="mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          Crypto News & Insights
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Stay updated with the latest cryptocurrency market news and analysis
        </p>
      </div>

      {/* Market Sentiment Overview */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 mb-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">
          Market Sentiment
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {marketSentiment.positive}%
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Bullish</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
              {marketSentiment.neutral}%
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Neutral</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {marketSentiment.negative}%
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Bearish</div>
          </div>
        </div>
      </div>

      {/* Market Insights */}
      {insights.length > 0 && (
        <div className="mb-6 animate-slide-up">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">
            Market Insights
          </h3>
          <div className="space-y-3">
            {insights.slice(0, 2).map((insight) => (
              <div
                key={insight.id}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
                    {insight.title}
                  </h4>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${getImpactColor(insight.impact)}`}>
                    {insight.impact}
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  {insight.insight}
                </p>
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                  <span>Confidence: {insight.confidence}%</span>
                  <span>•</span>
                  <span>Timeframe: {insight.timeframe}-term</span>
                  <span>•</span>
                  <span>Coins: {insight.relatedCoins.join(', ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trending Topics */}
      {trendingTopics.length > 0 && (
        <div className="mb-6 animate-slide-up">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">
            Trending Topics
          </h3>
          <div className="flex flex-wrap gap-2">
            {trendingTopics.slice(0, 6).map((topic) => (
              <button
                key={topic.topic}
                onClick={() => setSearchTerm(topic.topic)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-all hover-lift ${getSentimentColor(topic.sentiment)}`}
              >
                #{topic.topic} ({topic.count})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search crypto news..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none"
        />
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto animate-slide-up">
        {categories.map((category) => (
          <button
            key={category.key}
            onClick={() => setSelectedCategory(category.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all hover-lift flex items-center gap-1 ${
              selectedCategory === category.key
                ? 'bg-yellow-400 text-black'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <span>{category.emoji}</span>
            {category.label}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-lg"></div>
          ))}
        </div>
      )}

      {/* News Articles */}
      {!isLoading && (
        <div className="space-y-4 animate-slide-up">
          {filteredArticles.map((article, index) => (
            <div
              key={article.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift cursor-pointer transition-all"
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => setSelectedArticle(article)}
            >
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-yellow-600 dark:text-yellow-400">
                      {article.source}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {formatTimeAgo(article.publishedAt)}
                    </span>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getSentimentColor(article.sentiment)}`}>
                      {article.sentiment}
                    </div>
                  </div>

                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 line-clamp-2">
                    {article.title}
                  </h3>

                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                    {article.description}
                  </p>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {article.readTime} min read
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {article.category}
                    </span>
                  </div>
                </div>

                {article.imageUrl && (
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0 bg-gray-200 dark:bg-gray-700"
                  />
                )}

              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {!isLoading && filteredArticles.length === 0 && (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📰</div>
          <p className="text-gray-500 dark:text-gray-400">
            No news articles found matching your criteria
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
            }}
            className="mt-4 text-yellow-500 hover:text-yellow-600 font-medium"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
