import React, { useState, useEffect } from 'react';
import { HeroCarousel } from './HeroCarousel';
import { NewsCard } from './NewsCard';
import { TrendingSidebar } from './TrendingSidebar';
import { useApp } from '../lib/context';
import { Button } from './ui/button';
import { Skeleton } from './ui/skeleton';

const categories = ['All', 'Business', 'Technology', 'Science', 'Health', 'Entertainment', 'Sports'];

export const HomePage = () => {
  const { articles, loadingArticles, fetchArticles } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const category = selectedCategory === 'All' ? undefined : selectedCategory.toLowerCase();
    fetchArticles(category);
  }, [selectedCategory]);

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="serif mb-3 text-center">Your Gateway to Intelligent News</h1>
          <p className="text-center text-muted-foreground max-w-2xl mx-auto">
            AI-powered curation meets timeless journalism. Stay informed with personalized insights from around the world.
          </p>
        </div>

        <div className="mb-16">
          <HeroCarousel articles={articles} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-8">
              <h2 className="serif">Latest Stories</h2>
              <div className="flex gap-2 overflow-x-auto">
                {categories.slice(0, 5).map((category) => (
                  <Button
                    key={category}
                    variant={category === selectedCategory ? 'default' : 'outline'}
                    size="sm"
                    className="whitespace-nowrap"
                    onClick={() => handleCategoryClick(category)}
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>

            {loadingArticles ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="h-48 w-full rounded-lg" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ))}
              </div>
            ) : articles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {articles.slice(3).map((article, index) => (
                  <NewsCard key={article.id || article.url || `home-${index}`} article={article} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No articles found for this category.</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <TrendingSidebar />
          </div>
        </div>
      </div>
    </div>
  );
};
