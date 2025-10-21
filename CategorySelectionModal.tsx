import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Newspaper, TrendingUp, Heart, Briefcase, 
  Cpu, Globe, Trophy, Lightbulb, X 
} from 'lucide-react';
import { Button } from './ui/button';

interface CategorySelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (categories: string[]) => Promise<void>;
  initialCategories?: string[];
}

const CATEGORIES = [
  { id: 'technology', label: 'Technology', icon: Cpu, color: 'from-blue-500/20 to-cyan-500/20' },
  { id: 'health', label: 'Health', icon: Heart, color: 'from-red-500/20 to-pink-500/20' },
  { id: 'sports', label: 'Sports', icon: Trophy, color: 'from-green-500/20 to-emerald-500/20' },
  { id: 'business', label: 'Business', icon: Briefcase, color: 'from-amber-500/20 to-yellow-500/20' },
  { id: 'entertainment', label: 'Entertainment', icon: Lightbulb, color: 'from-purple-500/20 to-violet-500/20' },
  { id: 'science', label: 'Science', icon: Globe, color: 'from-indigo-500/20 to-blue-500/20' },
  { id: 'general', label: 'World News', icon: Newspaper, color: 'from-slate-500/20 to-gray-500/20' },
];

export const CategorySelectionModal = ({ 
  isOpen, 
  onClose, 
  onSave,
  initialCategories = []
}: CategorySelectionModalProps) => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCategories);
  const [isSaving, setIsSaving] = useState(false);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleSave = async () => {
    if (selectedCategories.length === 0) {
      return;
    }

    setIsSaving(true);
    try {
      await onSave(selectedCategories);
      onClose();
    } catch (error) {
      console.error('Error saving categories:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    // Save with default categories if they skip
    const defaultCategories = ['general', 'technology', 'business'];
    setSelectedCategories(defaultCategories);
    onSave(defaultCategories);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl bg-card rounded-2xl shadow-2xl border border-border overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 z-10 hover:bg-muted"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </Button>

            {/* Header */}
            <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 p-8 text-center border-b border-border">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center"
              >
                <Newspaper className="w-8 h-8 text-primary" />
              </motion.div>
              <h2 className="serif text-foreground mb-2">Welcome to InsightSphere!</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Let's personalize your news experience. Choose the categories you're interested in to get tailored content.
              </p>
            </div>

            {/* Categories Grid */}
            <div className="p-8">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {CATEGORIES.map((category, index) => {
                  const Icon = category.icon;
                  const isSelected = selectedCategories.includes(category.id);

                  return (
                    <motion.button
                      key={category.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => toggleCategory(category.id)}
                      className={`
                        relative p-6 rounded-xl border-2 transition-all duration-300
                        ${isSelected 
                          ? 'border-primary bg-primary/5 shadow-lg shadow-primary/20' 
                          : 'border-border hover:border-primary/50 hover:bg-muted/50'
                        }
                      `}
                    >
                      <div className={`
                        w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-br ${category.color}
                        flex items-center justify-center transition-transform duration-300
                        ${isSelected ? 'scale-110' : 'scale-100'}
                      `}>
                        <Icon className={`w-6 h-6 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                      </div>
                      <p className={`text-sm transition-colors ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                        {category.label}
                      </p>
                      
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center"
                        >
                          <svg className="w-4 h-4 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </motion.div>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Selection Counter */}
              <div className="text-center mb-6">
                <p className="text-sm text-muted-foreground">
                  {selectedCategories.length === 0 && 'Select at least one category to continue'}
                  {selectedCategories.length === 1 && '1 category selected'}
                  {selectedCategories.length > 1 && `${selectedCategories.length} categories selected`}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleSkip}
                  disabled={isSaving}
                >
                  Skip for Now
                </Button>
                <Button
                  className="flex-1 bg-primary text-primary-foreground"
                  onClick={handleSave}
                  disabled={selectedCategories.length === 0 || isSaving}
                >
                  {isSaving ? 'Saving...' : 'Continue'}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
