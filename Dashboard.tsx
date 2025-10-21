import React, { useState, useEffect } from 'react';
import { 
  Sparkles, TrendingUp, BookmarkCheck, Clock, User, 
  Settings, Newspaper, Heart, Briefcase, Cpu, Globe, Trophy, Lightbulb
} from 'lucide-react';
import { NewsCard } from './NewsCard';
import { CategorySelectionModal } from './CategorySelectionModal';
import { useApp } from '../lib/context';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

const CATEGORIES = [
  { id: 'technology', label: 'Technology', icon: Cpu },
  { id: 'health', label: 'Health', icon: Heart },
  { id: 'sports', label: 'Sports', icon: Trophy },
  { id: 'business', label: 'Business', icon: Briefcase },
  { id: 'entertainment', label: 'Entertainment', icon: Lightbulb },
  { id: 'science', label: 'Science', icon: Globe },
  { id: 'general', label: 'World News', icon: Newspaper },
];

export const Dashboard = () => {
  const { 
    user, 
    articles, 
    savedArticles, 
    loadingArticles,
    saveUserCategories,
    fetchPersonalizedNews,
    setCurrentView 
  } = useApp();

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  // Debug logging
  useEffect(() => {
    console.log('Dashboard: user =', user);
    console.log('Dashboard: articles count =', articles.length);
    console.log('Dashboard: savedArticles count =', savedArticles.length);
  }, [user, articles, savedArticles]);

  useEffect(() => {
    if (user) {
      console.log('Dashboard: User preferences:', user.preferences);
      // Show category selection modal for first-time users
      if (user.preferences.isFirstTime && user.preferences.categories.length === 0) {
        console.log('Dashboard: Showing category modal for first-time user');
        setShowCategoryModal(true);
      } else if (user.preferences.categories.length > 0) {
        // Fetch personalized news for returning users
        console.log('Dashboard: Fetching personalized news');
        fetchPersonalizedNews();
      }
    }
  }, [user]);

  if (!user) return null;

  const handleSaveCategories = async (categories: string[]) => {
    await saveUserCategories(categories, true);
  };

  // Filter articles based on selected category
  const filteredArticles = selectedFilter === 'all' 
    ? articles 
    : articles.filter(article => article.category?.toLowerCase() === selectedFilter.toLowerCase());

  const userInitials = user.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-background">
      {/* Category Selection Modal */}
      <CategorySelectionModal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        onSave={handleSaveCategories}
        initialCategories={user.preferences.categories}
      />

      {/* Hero Section with User Profile */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b border-border">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <div className="max-w-6xl mx-auto">
            {/* User Profile Card */}
            <Card className="p-6 mb-8 bg-card/80 backdrop-blur-sm border-border">
              <div className="flex items-start gap-6 flex-col md:flex-row">
                <Avatar className="w-20 h-20 border-4 border-primary/20">
                  <AvatarImage src={user.avatar || undefined} alt={user.name} />
                  <AvatarFallback className="bg-primary text-primary-foreground serif text-xl">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <h1 className="serif mb-2">Welcome back, {user.name.split(' ')[0]}</h1>
                  <p className="text-muted-foreground mb-4">{user.email}</p>
                  
                  {user.preferences.categories.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {user.preferences.categories.map((category, idx) => {
                        const categoryId = typeof category === 'string' ? category : category?.id || '';
                        const categoryInfo = CATEGORIES.find(c => c.id === categoryId);
                        const Icon = categoryInfo?.icon || Newspaper;
                        return (
                          <Badge 
                            key={categoryId || `badge-${idx}`} 
                            variant="secondary"
                            className="flex items-center gap-1 px-3 py-1"
                          >
                            <Icon className="w-3 h-3" />
                            {categoryInfo?.label || categoryId}
                          </Badge>
                        );
                      })}
                    </div>
                  )}
                  
                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setShowCategoryModal(true)}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Edit Preferences
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setCurrentView('settings')}
                    >
                      <User className="w-4 h-4 mr-2" />
                      Account Settings
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-6 bg-card/80 backdrop-blur-sm hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <BookmarkCheck className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">Saved Articles</p>
                    <p className="serif text-2xl text-foreground">{savedArticles.length}</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-card/80 backdrop-blur-sm hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">Interests</p>
                    <p className="serif text-2xl text-foreground">{user.preferences.categories.length}</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-card/80 backdrop-blur-sm hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">Fresh Stories</p>
                    <p className="serif text-2xl text-foreground">{articles.length}</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Personalized News Section */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="serif">Your Personalized Feed</h2>
                  <p className="text-sm text-muted-foreground">
                    Curated based on your interests
                  </p>
                </div>
              </div>
              
              <Button 
                variant="outline"
                onClick={() => fetchPersonalizedNews()}
                disabled={loadingArticles}
              >
                Refresh
              </Button>
            </div>

            {/* Category Filter Tabs */}
            {user.preferences.categories.length > 0 && (
              <div className="mb-6">
                <Tabs defaultValue="all" onValueChange={setSelectedFilter}>
                  <TabsList className="w-full justify-start overflow-x-auto flex-wrap h-auto">
                    <TabsTrigger value="all">All Stories</TabsTrigger>
                    {user.preferences.categories.map((category, idx) => {
                      const categoryId = typeof category === 'string' ? category : category?.id || '';
                      const categoryInfo = CATEGORIES.find(c => c.id === categoryId);
                      return (
                        <TabsTrigger key={categoryId || `cat-${idx}`} value={categoryId}>
                          {categoryInfo?.label || categoryId}
                        </TabsTrigger>
                      );
                    })}
                  </TabsList>
                </Tabs>
              </div>
            )}

            {/* News Grid */}
            {loadingArticles ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="p-4">
                    <Skeleton className="w-full h-48 mb-4" />
                    <Skeleton className="w-3/4 h-6 mb-2" />
                    <Skeleton className="w-full h-4 mb-2" />
                    <Skeleton className="w-full h-4" />
                  </Card>
                ))}
              </div>
            ) : filteredArticles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredArticles.map((article, index) => (
                  <NewsCard key={`personalized-${article.id || article.url || index}`} article={article} showCategory />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Newspaper className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="serif mb-2">No articles found</h3>
                <p className="text-muted-foreground mb-4">
                  {user.preferences.categories.length === 0
                    ? 'Select your interests to get personalized news'
                    : 'Try refreshing or selecting different categories'}
                </p>
                {user.preferences.categories.length === 0 && (
                  <Button onClick={() => setShowCategoryModal(true)}>
                    Choose Categories
                  </Button>
                )}
              </Card>
            )}
          </div>

          {/* Saved Articles Section */}
          {savedArticles.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="serif">Saved for Later</h2>
                <Button variant="ghost" onClick={() => setCurrentView('my-feed')}>
                  View All
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedArticles.slice(0, 3).map((article, index) => (
                  <NewsCard key={`saved-${article.id || article.url || index}`} article={article} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
