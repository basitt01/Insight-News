import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, RefreshCw, TrendingUp, AlertCircle, CheckCircle2, Wifi, WifiOff } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { useApp } from '../lib/context';
import { newsService } from '../lib/services/news.service';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  role: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  isError?: boolean;
}

interface TrendingArticle {
  title: string;
  source: string;
  url: string;
  urlToImage?: string;
}

type ChatbotState = 'active' | 'fallback' | 'recovery';

export const AIChatbot = () => {
  const { sendChatMessage } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [chatbotState, setChatbotState] = useState<ChatbotState>('active');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'ai',
      content: "Hello! I'm your AI News Assistant powered by Google Gemini. I can help you summarize articles, explain complex topics, or find news on specific subjects. How can I assist you today?",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [trendingNews, setTrendingNews] = useState<TrendingArticle[]>([]);
  const [lastFailedQuery, setLastFailedQuery] = useState<string>('');
  const [isCheckingConnection, setIsCheckingConnection] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isTyping, chatbotState]);

  // Scroll to bottom when chatbot opens
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 100);
    }
  }, [isOpen]);

  // Fetch trending news when entering fallback state
  useEffect(() => {
    if (chatbotState === 'fallback' && trendingNews.length === 0) {
      fetchTrendingNews();
    }
  }, [chatbotState]);

  const fetchTrendingNews = async () => {
    try {
      const { articles } = await newsService.getTrendingNews(5);
      if (articles && articles.length > 0) {
        setTrendingNews(articles.slice(0, 5).map(article => ({
          title: article.title,
          source: article.source?.name || 'News Source',
          url: article.url,
          urlToImage: article.urlToImage,
        })));
      }
    } catch (error) {
      console.error('Error fetching trending news:', error);
    }
  };

  const checkAPIHealth = async (): Promise<boolean> => {
    try {
      // Send a simple test query to check if Gemini is responding
      const testResponse = await sendChatMessage('test connection');
      
      // Check if response contains error indicators
      const isHealthy = 
        !testResponse.includes('experiencing high demand') &&
        !testResponse.includes('taking a short break') &&
        !testResponse.includes('temporarily unavailable') &&
        !testResponse.includes('quota') &&
        !testResponse.includes('rate limit');
      
      return isHealthy;
    } catch (error) {
      return false;
    }
  };

  const handleSend = async (retryQuery?: string) => {
    const queryToSend = retryQuery || inputValue.trim();
    if (!queryToSend || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: queryToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!retryQuery) {
      setInputValue('');
    }
    setIsTyping(true);

    try {
      const response = await sendChatMessage(queryToSend);
      
      // Check if response indicates API unavailability
      const isUnavailable = 
        response.includes('experiencing high demand') ||
        response.includes('taking a short break') ||
        response.includes('temporarily unavailable') ||
        response.includes('quota') ||
        response.includes('rate limit');

      if (isUnavailable) {
        // Enter fallback state
        setChatbotState('fallback');
        setLastFailedQuery(queryToSend);
        
        const fallbackMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'system',
          content: "I'm currently experiencing high demand. Let me show you today's trending headlines while I recover!",
          timestamp: new Date(),
          isError: true,
        };
        setMessages((prev) => [...prev, fallbackMessage]);
      } else {
        // Successful response - ensure we're in active state
        setChatbotState('active');
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: response,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiResponse]);
      }
    } catch (error: any) {
      // Enter fallback state on error
      setChatbotState('fallback');
      setLastFailedQuery(queryToSend);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: "I'm having trouble connecting right now. Check out the latest news below while I recover!",
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleRetry = async () => {
    if (!lastFailedQuery || isCheckingConnection) return;

    // Enter recovery state
    setChatbotState('recovery');
    setIsCheckingConnection(true);

    // Wait a bit for visual feedback
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Check API health
    const isHealthy = await checkAPIHealth();

    if (isHealthy) {
      // API is back online - transition to active state
      setIsCheckingConnection(false);
      
      // Show success message
      const successMessage: Message = {
        id: Date.now().toString(),
        role: 'system',
        content: "Great news! I'm back online and ready to help. Let me answer your question now...",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, successMessage]);

      // Wait for success message to be visible
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Return to active state and process the query
      setChatbotState('active');
      handleSend(lastFailedQuery);
      setLastFailedQuery('');
    } else {
      // Still unavailable - return to fallback
      setIsCheckingConnection(false);
      setChatbotState('fallback');
      
      // Refresh trending news
      await fetchTrendingNews();
      
      const stillDownMessage: Message = {
        id: Date.now().toString(),
        role: 'system',
        content: "I'm still recovering. Here are the latest headlines for you to explore!",
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, stillDownMessage]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isTyping && chatbotState === 'active') {
      handleSend();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const openArticle = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getStateIndicator = () => {
    switch (chatbotState) {
      case 'active':
        return {
          icon: <Wifi className="w-4 h-4" />,
          text: 'Connected',
          color: 'text-green-600 dark:text-green-500',
        };
      case 'fallback':
        return {
          icon: <WifiOff className="w-4 h-4" />,
          text: 'Offline',
          color: 'text-orange-600 dark:text-orange-500',
        };
      case 'recovery':
        return {
          icon: <RefreshCw className="w-4 h-4 animate-spin" />,
          text: 'Reconnecting...',
          color: 'text-blue-600 dark:text-blue-500',
        };
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        size="icon"
        className="fixed bottom-6 right-6 md:bottom-8 md:right-8 h-14 w-14 md:h-16 md:w-16 rounded-full shadow-2xl bg-primary text-primary-foreground hover:scale-110 transition-all duration-300 z-40 hover:shadow-primary/50"
        aria-label="Open AI News Assistant"
      >
        <MessageCircle className="w-6 h-6 md:w-7 md:h-7" />
      </Button>
    );
  }

  const stateIndicator = getStateIndicator();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-0 right-0 md:bottom-6 md:right-6 w-full md:w-full md:max-w-md h-[100vh] md:h-[min(700px,90vh)] bg-card md:rounded-2xl shadow-2xl border-t md:border border-border flex flex-col z-40 overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground p-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center backdrop-blur-sm">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div className="flex-1">
            <h3 className="serif text-primary-foreground">AI News Assistant</h3>
            <div className={`flex items-center gap-1.5 text-xs ${stateIndicator.color}`}>
              {stateIndicator.icon}
              <span>{stateIndicator.text}</span>
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(false)}
          className="hover:bg-primary-foreground/20 text-primary-foreground rounded-full transition-all hover:rotate-90 duration-300"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden bg-muted/30">
        <AnimatePresence mode="wait">
          {chatbotState === 'active' && (
            <motion.div
              key="active-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <ScrollArea className="h-full p-4">
                <div className="space-y-4 pb-4">
                  {messages.map((message, index) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`flex ${
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {message.role === 'system' ? (
                        // System Message
                        <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
                          message.isError 
                            ? 'bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800/50'
                            : 'bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/50'
                        }`}>
                          <div className="flex items-start gap-3">
                            {message.isError ? (
                              <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-500 flex-shrink-0 mt-0.5" />
                            ) : (
                              <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-500 flex-shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1">
                              <p className="text-sm text-foreground leading-relaxed">{message.content}</p>
                              <p className="text-xs text-muted-foreground mt-2">
                                {formatTime(message.timestamp)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        // User/AI Message
                        <div
                          className={`max-w-[85%] rounded-2xl p-4 shadow-md transition-all hover:shadow-lg ${
                            message.role === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-card text-card-foreground border border-border'
                          }`}
                        >
                          {message.role === 'ai' && (
                            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border/50">
                              <Sparkles className="w-4 h-4 text-accent" />
                              <span className="text-xs text-muted-foreground">AI Assistant</span>
                            </div>
                          )}
                          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                            {message.content}
                          </p>
                          <p
                            className={`text-xs mt-2 ${
                              message.role === 'user'
                                ? 'text-primary-foreground/60'
                                : 'text-muted-foreground'
                            }`}
                          >
                            {formatTime(message.timestamp)}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                  
                  {/* Typing Indicator */}
                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-start"
                    >
                      <div className="bg-card border border-border rounded-2xl p-4 shadow-md">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-4 h-4 text-accent" />
                          <span className="text-xs text-muted-foreground">AI is thinking...</span>
                        </div>
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} className="h-1" />
                </div>
              </ScrollArea>
            </motion.div>
          )}

          {chatbotState === 'fallback' && (
            <motion.div
              key="fallback-state"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <ScrollArea className="h-full p-6">
                <div className="space-y-6">
                  {/* Fallback Header */}
                  <div className="text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: 'spring' }}
                      className="w-16 h-16 mx-auto mb-4 rounded-full bg-orange-100 dark:bg-orange-950/30 flex items-center justify-center"
                    >
                      <WifiOff className="w-8 h-8 text-orange-600 dark:text-orange-500" />
                    </motion.div>
                    <h3 className="serif text-foreground mb-2">AI Taking a Short Break</h3>
                    <p className="text-sm text-muted-foreground">
                      Our AI assistant is experiencing high demand. Meanwhile, explore top headlines below!
                    </p>
                  </div>

                  {/* Trending News */}
                  {trendingNews.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-accent">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-sm">Trending Headlines</span>
                      </div>
                      {trendingNews.map((article, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 + idx * 0.1 }}
                          onClick={() => openArticle(article.url)}
                          className="bg-card border border-border rounded-xl p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group hover:border-primary/50"
                        >
                          <div className="flex gap-3">
                            {article.urlToImage && (
                              <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                                <img 
                                  src={article.urlToImage} 
                                  alt={article.title}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                  }}
                                />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm line-clamp-2 group-hover:text-primary transition-colors">
                                {article.title}
                              </h4>
                              <p className="text-xs text-muted-foreground mt-1">{article.source}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Try Again Button */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    <Button
                      onClick={handleRetry}
                      variant="outline"
                      className="w-full gap-2 hover:bg-primary hover:text-primary-foreground transition-all"
                      disabled={isCheckingConnection}
                    >
                      <RefreshCw className="w-4 h-4" />
                      Try AI Assistant Again
                    </Button>
                  </motion.div>
                </div>
              </ScrollArea>
            </motion.div>
          )}

          {chatbotState === 'recovery' && (
            <motion.div
              key="recovery-state"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="h-full flex items-center justify-center p-8"
            >
              <div className="text-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="w-20 h-20 mx-auto mb-6 rounded-full bg-blue-100 dark:bg-blue-950/30 flex items-center justify-center"
                >
                  <RefreshCw className="w-10 h-10 text-blue-600 dark:text-blue-500" />
                </motion.div>
                <h3 className="serif text-foreground mb-2">Reconnecting to AI</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Testing connection to Google Gemini...
                </p>
                <div className="flex items-center justify-center gap-2">
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-2 h-2 bg-blue-600 dark:bg-blue-500 rounded-full"
                  />
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                    className="w-2 h-2 bg-blue-600 dark:bg-blue-500 rounded-full"
                  />
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                    className="w-2 h-2 bg-blue-600 dark:bg-blue-500 rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border bg-card/95 backdrop-blur-sm">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={
              chatbotState === 'active' 
                ? "Ask me anything about the news..." 
                : "AI is currently offline..."
            }
            className="flex-1 bg-input-background border-border focus:border-primary transition-colors"
            disabled={isTyping || chatbotState !== 'active'}
            autoFocus={chatbotState === 'active'}
          />
          <Button
            onClick={() => handleSend()}
            size="icon"
            className="bg-primary text-primary-foreground flex-shrink-0 hover:bg-primary/90 transition-all hover:scale-105"
            disabled={isTyping || !inputValue.trim() || chatbotState !== 'active'}
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
        <div className="flex items-center justify-center gap-1 mt-3 text-xs text-muted-foreground/60">
          <Sparkles className="w-3 h-3" />
          <span>Powered by Google Gemini AI</span>
        </div>
      </div>
    </motion.div>
  );
};
