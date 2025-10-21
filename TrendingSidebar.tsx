import React from 'react';
import { TrendingUp, ArrowRight } from 'lucide-react';
import { trendingTopics } from '../lib/mock-data';
import { Button } from './ui/button';

export const TrendingSidebar = () => {
  return (
    <div className="bg-card rounded-2xl p-6 border border-border sticky top-24">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-5 h-5 text-primary" />
        <h3 className="serif">Trending Topics</h3>
      </div>

      <div className="space-y-4">
        {trendingTopics.map((topic, index) => (
          <div
            key={topic.id}
            className="group cursor-pointer hover:bg-muted/50 -mx-3 px-3 py-3 rounded-lg transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-muted-foreground">#{index + 1}</span>
                  <h4 className="group-hover:text-primary transition-colors">
                    {topic.topic}
                  </h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  {topic.articleCount} articles
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-1" />
            </div>
          </div>
        ))}
      </div>

      <Button variant="outline" className="w-full mt-6">
        View All Topics
      </Button>
    </div>
  );
};
