import React, { useState } from 'react';
import { User, Bell, Palette, Shield, Key, Sparkles } from 'lucide-react';
import { useApp } from '../lib/context';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { categories } from '../lib/mock-data';

export const SettingsPage = () => {
  const { user, updatePreferences, darkMode, toggleDarkMode } = useApp();
  const [selectedCategories, setSelectedCategories] = useState(user?.preferences.categories || []);
  const [aiRecommendations, setAiRecommendations] = useState(user?.preferences.aiRecommendations || true);
  const [notifications, setNotifications] = useState(user?.preferences.notifications || true);

  if (!user) return null;

  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== category));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const handleSave = () => {
    updatePreferences({
      categories: selectedCategories,
      aiRecommendations,
      notifications,
    });
    alert('Settings saved successfully!');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b border-border">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <h1 className="serif mb-3">Settings</h1>
          <p className="text-muted-foreground">
            Manage your account and preferences
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="bg-card rounded-2xl p-8 border border-border">
            <div className="flex items-center gap-3 mb-6">
              <User className="w-5 h-5 text-primary" />
              <h2 className="serif">Profile Information</h2>
            </div>

            <div className="flex items-center gap-6 mb-6">
              <Avatar className="w-20 h-20">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <Button variant="outline">Change Photo</Button>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" defaultValue={user.name} className="mt-2" />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue={user.email} className="mt-2" />
              </div>

              <Button className="bg-primary text-primary-foreground">Update Profile</Button>
            </div>
          </div>

          <div className="bg-card rounded-2xl p-8 border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="serif">News Preferences</h2>
            </div>

            <div className="mb-6">
              <Label className="mb-3 block">Preferred Categories</Label>
              <p className="text-sm text-muted-foreground mb-4">
                Select topics you're interested in for personalized recommendations
              </p>
              <div className="flex flex-wrap gap-3">
                {categories.filter((c) => c !== 'All').map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategories.includes(category) ? 'default' : 'outline'}
                    onClick={() => toggleCategory(category)}
                    className="rounded-full"
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>

            <Separator className="my-6" />

            <div className="flex items-center justify-between">
              <div>
                <Label>AI-Powered Recommendations</Label>
                <p className="text-sm text-muted-foreground">
                  Get personalized news suggestions based on your reading habits
                </p>
              </div>
              <Switch
                checked={aiRecommendations}
                onCheckedChange={setAiRecommendations}
              />
            </div>
          </div>

          <div className="bg-card rounded-2xl p-8 border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="w-5 h-5 text-primary" />
              <h2 className="serif">Notifications</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive alerts for breaking news and trending topics
                  </p>
                </div>
                <Switch
                  checked={notifications}
                  onCheckedChange={setNotifications}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label>Email Digest</Label>
                  <p className="text-sm text-muted-foreground">
                    Daily summary of top stories in your inbox
                  </p>
                </div>
                <Switch defaultChecked />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label>Breaking News Alerts</Label>
                  <p className="text-sm text-muted-foreground">
                    Instant notifications for major breaking news
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl p-8 border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Palette className="w-5 h-5 text-primary" />
              <h2 className="serif">Appearance</h2>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Dark Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Switch between light and dark themes
                </p>
              </div>
              <Switch
                checked={darkMode}
                onCheckedChange={toggleDarkMode}
              />
            </div>
          </div>

          <div className="bg-card rounded-2xl p-8 border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Key className="w-5 h-5 text-primary" />
              <h2 className="serif">Security</h2>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="current-password">Current Password</Label>
                <Input id="current-password" type="password" className="mt-2" />
              </div>

              <div>
                <Label htmlFor="new-password">New Password</Label>
                <Input id="new-password" type="password" className="mt-2" />
              </div>

              <div>
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input id="confirm-password" type="password" className="mt-2" />
              </div>

              <Button variant="outline">Change Password</Button>
            </div>
          </div>

          <div className="flex gap-4">
            <Button onClick={handleSave} className="bg-primary text-primary-foreground">
              Save All Changes
            </Button>
            <Button variant="outline">Cancel</Button>
          </div>
        </div>
      </div>
    </div>
  );
};
