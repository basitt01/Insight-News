import React, { useState } from 'react';
import { Heart, Bookmark, Clock, ExternalLink, Sparkles, BookmarkCheck } from 'lucide-react';
import type { NewsArticle } from '../lib/supabase';
import { useApp } from '../lib/context';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';

interface NewsCardProps {
  article: any;
  variant?: 'default' | 'featured' | 'compact';
  showCategory?: boolean;
}

export const NewsCard = ({ article, variant = 'default', showCategory = false }: NewsCardProps) => {
  const { 
    setCurrentView, 
    setSelectedArticle, 
    isAuthenticated, 
    savedArticles,
    saveArticle,
    unsaveArticle,
    summarizeArticle
  } = useApp();
  
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const isSaved = savedArticles.some((saved) => saved.url === article.url);
  
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleCardClick = () => {
    setSelectedArticle(article);
    setCurrentView('article');
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please login to save articles');
      return;
    }

    setIsSaving(true);
    try {
      if (isSaved) {
        await unsaveArticle(article.url);
      } else {
        await saveArticle(article);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSummarize = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (isSummarizing) return;
    
    setIsSummarizing(true);
    setSummary(null); // Clear any previous summary
    
    try {
      const articleSummary = await summarizeArticle(article);
      
      if (articleSummary) {
        setSummary(articleSummary);
        toast.success('Summary generated successfully!');
      } else {
        throw new Error('No summary returned');
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to generate summary';
      
      // Show user-friendly error messages and provide fallback (console error logged in context layer)
      if (errorMessage.includes('high demand') || errorMessage.includes('Rate limit')) {
        toast.info('AI busy - showing article excerpt instead.', {
          duration: 4000,
        });
        // Show the description as a fallback
        setSummary(article.description || article.content?.substring(0, 200) + '...' || 'No summary available');
      } else if (errorMessage.includes('Too many')) {
        toast.warning(errorMessage, {
          duration: 5000,
        });
        setSummary(null);
      } else {
        toast.error('Unable to generate summary.', {
          duration: 3000,
        });
        setSummary(null);
      }
    } finally {
      setIsSummarizing(false);
    }
  };

  if (variant === 'compact') {
    return (
      <div
        onClick={handleCardClick}
        className="group flex gap-4 p-4 rounded-xl hover:bg-muted/50 cursor-pointer transition-colors border border-transparent hover:border-border"
      >
        {article.urlToImage && (
          <ImageWithFallback
            src={article.urlToImage}
            alt={article.title}
            className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          {showCategory && article.category && (
            <Badge variant="secondary" className="mb-2">
              {typeof article.category === 'string' ? article.category : article.category?.name || 'News'}
            </Badge>
          )}
          <h4 className="serif mb-1 line-clamp-2">{article.title}</h4>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{typeof article.source === 'string' ? article.source : article.source?.name || 'Unknown Source'}</span>
            <span>•</span>
            <Clock className="w-3 h-3" />
            <span>{formatDate(article.publishedAt || article.published_at)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className="group overflow-hidden border border-border hover:shadow-xl transition-all duration-300">
      <div 
        onClick={handleCardClick}
        className="cursor-pointer"
      >
        {/* Image */}
        {article.urlToImage && (
          <div className="relative overflow-hidden">
            <ImageWithFallback
              src={article.urlToImage}
              alt={article.title}
              className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {showCategory && article.category && (
              <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
                {typeof article.category === 'string' ? article.category : article.category?.name || 'News'}
              </Badge>
            )}
          </div>
        )}
        
        {/* Content */}
        <div className="p-6">
          <h3 className="serif mb-3 line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h3>
          
          {!summary && article.description && (
            <p className="text-muted-foreground mb-4 line-clamp-3">{article.description}</p>
          )}
          
          {summary && (
            <div className="mb-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-xs text-primary">AI Summary</span>
              </div>
              <p className="text-sm text-foreground">{summary}</p>
            </div>
          )}
          
          {/* Action Buttons */}
          <div className="flex items-center gap-2 mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSummarize}
              disabled={isSummarizing}
              className="flex-1"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {isSummarizing ? 'Summarizing...' : summary ? 'Regenerate' : 'Summarize with AI'}
            </Button>
            
            {isAuthenticated && (
              <Button
                variant={isSaved ? "default" : "outline"}
                size="sm"
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1"
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 mr-2" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4 mr-2" />
                    Save Article
                  </>
                )}
              </Button>
            )}
          </div>
          
          {/* Metadata */}
          <div className="flex items-center justify-between pt-4 border-t border-border text-sm text-muted-foreground">
            <span>{typeof article.source === 'string' ? article.source : article.source?.name || 'Unknown Source'}</span>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {formatDate(article.publishedAt || article.published_at)}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
