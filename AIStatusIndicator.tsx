import React, { useState, useEffect } from 'react';
import { Sparkles, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export const AIStatusIndicator = () => {
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    checkAIStatus();
    // Check status every 5 minutes
    const interval = setInterval(checkAIStatus, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const checkAIStatus = async () => {
    if (checking) return;
    
    setChecking(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b9d4dbbe/api-status`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setAiAvailable(data.geminiApi?.includes('configured_model') || false);
      } else {
        setAiAvailable(false);
      }
    } catch (error) {
      console.error('Error checking AI status:', error);
      setAiAvailable(false);
    } finally {
      setChecking(false);
    }
  };

  if (aiAvailable === null) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 opacity-70 hover:opacity-100 transition-opacity">
      <div className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs ${
        aiAvailable 
          ? 'bg-primary/10 text-primary border border-primary/20' 
          : 'bg-muted text-muted-foreground border border-border'
      }`}>
        {aiAvailable ? (
          <>
            <Sparkles className="w-3 h-3" />
            <span>AI Active</span>
          </>
        ) : (
          <>
            <AlertCircle className="w-3 h-3" />
            <span>AI Limited</span>
          </>
        )}
      </div>
    </div>
  );
};
