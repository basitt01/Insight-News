import React, { useState, useEffect } from 'react';
import { Search, Filter, TrendingUp, Sparkles, LogIn } from 'lucide-react';
import { NewsCard } from './NewsCard';
import { useApp } from '../lib/context';
import { categories } from '../lib/mock-data';
import { newsService } from '../lib/services/news.service';
import { preferencesService } from '../lib/services/preferences.service';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

// Helper function to format category names for display
const formatCategoryName = (category: string): string => {
  if (!category) return '';
  // Handle special cases
  if (category === 'general') return 'World News';
  // Capitalize first letter
  return category.charAt(0).toUpperCase() + category.slice(1);
};

export const CategoriesPage = () => {
  const { articles, currentView, user, isAuthenticated, setCurrentView } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [viewArticles, setViewArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Determine which view we're showing
  const isTrendingView = currentView === 'trending';
  const isMyFeedView = currentView === 'my-feed';
  const isCategoriesView = currentView === 'categories';

  // Fetch data based on the view
  useEffect(() => {
    const fetchData = async () => {
      if (isTrendingView) {
        setLoading(true);
        const { articles: trendingArticles, error } = await newsService.getTrendingArticles(30);
        if (!error && trendingArticles) {
          setViewArticles(trendingArticles);
        }
        setLoading(false);
      } else if (isMyFeedView) {
        if (isAuthenticated && user?.preferences?.categories?.length > 0) {
          setLoading(true);
          const { articles: personalizedArticles, error } = await preferencesService.getPersonalizedNews(
            user.preferences.categories,
            30
          );
          if (!error && personalizedArticles) {
            setViewArticles(personalizedArticles);
          }
          setLoading(false);
        } else {
          setViewArticles([]);
        }
      } else {
        // Categories view uses articles from context
        setViewArticles(articles);
      }
    };

    fetchData();
  }, [currentView, isAuthenticated, user?.preferences?.categories]);

  const filteredArticles = viewArticles
    .filter((article) => {
      // For trending and my-feed, don't filter by category unless user explicitly selects one
      const matchesCategory = (isTrendingView || isMyFeedView) 
        ? selectedCategory === 'All' || article.category === selectedCategory
        : selectedCategory === 'All' || article.category === selectedCategory;
      const matchesSearch = article.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'latest') {
        return new Date(b.publishedAt || b.published_at).getTime() - new Date(a.publishedAt || a.published_at).getTime();
      }
      return 0;
    });

  // Page title and description based on view
  const getPageHeader = () => {
    if (isTrendingView) {
      return {
        title: 'Trending Now',
        description: 'Discover the most popular and talked-about stories of the moment',
        icon: <TrendingUp className="w-8 h-8 text-primary" />
      };
    } else if (isMyFeedView) {
      return {
        title: 'My Personalized Feed',
        description: 'News curated specifically for your interests and preferences',
        icon: <Sparkles className="w-8 h-8 text-primary" />
      };
    } else {
      return {
        title: 'Explore by Category',
        description: 'Browse news articles organized by topics that matter to you',
        icon: null
      };
    }
  };

  const pageHeader = getPageHeader();

  // Show login prompt for My Feed if not authenticated
  if (isMyFeedView && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b border-border">
          <div className="container mx-auto px-4 lg:px-8 py-12">
            <div className="flex items-center gap-3 mb-3">
              {pageHeader.icon}
              <h1 className="serif">{pageHeader.title}</h1>
            </div>
            <p className="text-muted-foreground">{pageHeader.description}</p>
          </div>
        </div>
        <div className="container mx-auto px-4 lg:px-8 py-16">
          <div className="max-w-md mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <LogIn className="w-10 h-10 text-primary" />
            </div>
            <h2 className="serif mb-3">Sign In to View Your Feed</h2>
            <p className="text-muted-foreground mb-6">
              Create an account or sign in to access your personalized news feed tailored to your interests.
            </p>
            <Button onClick={() => setCurrentView('auth')} size="lg">
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show preferences prompt for My Feed if no categories selected
  if (isMyFeedView && isAuthenticated && (!user?.preferences?.categories || user.preferences.categories.length === 0)) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b border-border">
          <div className="container mx-auto px-4 lg:px-8 py-12">
            <div className="flex items-center gap-3 mb-3">
              {pageHeader.icon}
              <h1 className="serif">{pageHeader.title}</h1>
            </div>
            <p className="text-muted-foreground">{pageHeader.description}</p>
          </div>
        </div>
        <div className="container mx-auto px-4 lg:px-8 py-16">
          <div className="max-w-md mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <h2 className="serif mb-3">Select Your Interests</h2>
            <p className="text-muted-foreground mb-6">
              Choose your favorite topics to get a personalized news feed tailored just for you.
            </p>
            <Button onClick={() => setCurrentView('settings')} size="lg">
              Choose Topics
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b border-border">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <div className="flex items-center gap-3 mb-3">
            {pageHeader.icon}
            <h1 className="serif">{pageHeader.title}</h1>
          </div>
          <p className="text-muted-foreground">{pageHeader.description}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="latest">Latest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(category)}
                className="rounded-full"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            {loading ? (
              'Loading articles...'
            ) : (
              <>
                Showing {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}
                {selectedCategory !== 'All' && ` in ${selectedCategory}`}
                {isMyFeedView && user?.preferences?.categories?.length > 0 && (
                  <span className="ml-2 text-primary">
                    • Based on: {user.preferences.categories.map(cat => {
                      if (typeof cat === 'string') {
                        return formatCategoryName(cat);
                      } else if (typeof cat === 'object' && cat !== null) {
                        return cat.name || cat.label || '';
                      }
                      return '';
                    }).filter(Boolean).join(', ')}
                  </span>
                )}
              </>
            )}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-card rounded-lg border border-border p-4 animate-pulse">
                <div className="aspect-video bg-muted rounded-md mb-4"></div>
                <div className="h-6 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article, index) => (
                <NewsCard key={article.id || article.url || `article-${index}`} article={article} />
              ))}
            </div>

            {filteredArticles.length === 0 && (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="serif mb-2">No articles found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
