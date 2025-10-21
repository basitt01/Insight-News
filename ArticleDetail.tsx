import React, { useState } from 'react';
import { ArrowLeft, Heart, Bookmark, Share2, ExternalLink, Clock, Calendar, Sparkles } from 'lucide-react';
import { useApp } from '../lib/context';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';
import { Alert, AlertDescription } from './ui/alert';

export const ArticleDetail = () => {
  const { selectedArticle, setCurrentView, toggleLike, toggleSave, isAuthenticated, summarizeArticle } = useApp();
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isFallbackSummary, setIsFallbackSummary] = useState(false);

  if (!selectedArticle) return null;

  const handleBack = () => {
    setCurrentView(isAuthenticated ? 'dashboard' : 'home');
  };

  const handleSummarize = async () => {
    if (isSummarizing) return;
    
    setIsSummarizing(true);
    setAiSummary('');
    setIsFallbackSummary(false);
    
    try {
      const summary = await summarizeArticle(selectedArticle);
      
      if (summary) {
        setAiSummary(summary);
        // Note: We're not setting isFallbackSummary here because the context layer
        // doesn't pass that info. The summary will work either way.
        toast.success('Summary generated successfully!');
      } else {
        throw new Error('No summary returned');
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to generate summary';
      
      // Show user-friendly error messages (console error logged in context layer)
      if (errorMessage.includes('high demand') || errorMessage.includes('Rate limit')) {
        toast.info('AI busy - showing article excerpt instead.', {
          duration: 4000,
        });
        // Show the description as a fallback
        if (selectedArticle.description || selectedArticle.summary) {
          setAiSummary(selectedArticle.description || selectedArticle.summary || '');
          setIsFallbackSummary(true);
        }
      } else if (errorMessage.includes('Too many')) {
        toast.warning(errorMessage, {
          duration: 5000,
        });
      } else {
        toast.error('Unable to generate summary. Please try again later.', {
          duration: 4000,
        });
      }
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: selectedArticle.title,
        text: selectedArticle.summary,
        url: window.location.href,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-8">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <article className="max-w-4xl mx-auto">
          <div className="mb-8">
            <Badge className="mb-4 bg-primary text-primary-foreground">
              {typeof selectedArticle.category === 'string' ? selectedArticle.category : selectedArticle.category?.name || 'News'}
            </Badge>
            <h1 className="serif mb-4">{selectedArticle.title}</h1>
            <p className="text-muted-foreground mb-6">{selectedArticle.summary || selectedArticle.description}</p>

            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-6">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  {selectedArticle.author ? selectedArticle.author.charAt(0) : 'A'}
                </div>
                <div>
                  <p>{selectedArticle.author || 'Unknown'}</p>
                  <p className="text-xs">
                    {typeof selectedArticle.source === 'string' ? selectedArticle.source : selectedArticle.source?.name || 'Unknown Source'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {new Date(selectedArticle.publishedAt || selectedArticle.published_at).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>

              {selectedArticle.readTime && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {selectedArticle.readTime} min read
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              {isAuthenticated && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => toggleLike(selectedArticle.id)}
                    className={selectedArticle.liked ? 'border-red-500 text-red-500' : ''}
                  >
                    <Heart className={`w-4 h-4 mr-2 ${selectedArticle.liked ? 'fill-red-500' : ''}`} />
                    Like
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => toggleSave(selectedArticle.id)}
                    className={selectedArticle.saved ? 'border-primary text-primary' : ''}
                  >
                    <Bookmark className={`w-4 h-4 mr-2 ${selectedArticle.saved ? 'fill-primary' : ''}`} />
                    Save
                  </Button>
                </>
              )}

              <Button variant="outline" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>

              <Button 
                variant="outline" 
                onClick={handleSummarize} 
                className="bg-primary/5 border-primary/20"
                disabled={isSummarizing}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {isSummarizing ? 'Generating...' : 'Summarize with AI'}
              </Button>
            </div>

            {aiSummary && (
              <Alert className={`mb-6 ${isFallbackSummary ? 'bg-muted/50 border-muted-foreground/20' : 'bg-primary/5 border-primary/20'}`}>
                <Sparkles className={`h-4 w-4 ${isFallbackSummary ? 'text-muted-foreground' : 'text-primary'}`} />
                <AlertDescription className="mt-2">
                  <p className="text-sm">
                    <strong className={isFallbackSummary ? 'text-muted-foreground' : 'text-primary'}>
                      {isFallbackSummary ? 'Quick Summary:' : 'AI Summary:'}
                    </strong> {aiSummary}
                  </p>
                </AlertDescription>
              </Alert>
            )}
          </div>

          <ImageWithFallback
            src={selectedArticle.image}
            alt={selectedArticle.title}
            className="w-full h-96 object-cover rounded-2xl mb-8"
          />

          <div className="prose prose-lg max-w-none">
            <p className="text-foreground leading-relaxed mb-6">
              {selectedArticle.content}
            </p>

            <p className="text-foreground leading-relaxed mb-6">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
            </p>

            <h3 className="serif mt-8 mb-4">Key Developments</h3>
            <p className="text-foreground leading-relaxed mb-6">
              Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
            </p>

            <h3 className="serif mt-8 mb-4">Looking Ahead</h3>
            <p className="text-foreground leading-relaxed mb-6">
              Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit, sed quia non numquam eius modi tempora incidunt ut labore et dolore magnam aliquam quaerat voluptatem.
            </p>
          </div>

          <Separator className="my-8" />

          <div className="flex items-center justify-between">
            <Button variant="outline">
              <ExternalLink className="w-4 h-4 mr-2" />
              Read Full Article
            </Button>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Share:</span>
              <Button variant="ghost" size="icon">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </Button>
              <Button variant="ghost" size="icon">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                </svg>
              </Button>
              <Button variant="ghost" size="icon">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </Button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
