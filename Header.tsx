import React from 'react';
import { Moon, Sun, User, LogOut, Settings } from 'lucide-react';
import { useApp } from '../lib/context';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

export const Header = () => {
  const { darkMode, toggleDarkMode, isAuthenticated, user, logout, setCurrentView } = useApp();

  // Debug logging
  React.useEffect(() => {
    console.log('Header: isAuthenticated =', isAuthenticated, 'user =', user);
  }, [isAuthenticated, user]);

  const navItems = isAuthenticated
    ? ['Home', 'Dashboard', 'Categories', 'Trending', 'My Feed']
    : ['Home', 'Categories', 'Trending'];

  const handleNavClick = (item: string) => {
    const viewMap: { [key: string]: string } = {
      'Home': 'home',
      'Dashboard': 'dashboard',
      'Categories': 'categories',
      'Trending': 'trending',
      'My Feed': 'my-feed',
    };
    setCurrentView(viewMap[item] || 'home');
  };

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border backdrop-blur-md bg-opacity-95">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div 
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => setCurrentView(isAuthenticated ? 'dashboard' : 'home')}
          >
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground serif">IS</span>
            </div>
            <h1 className="serif">InsightSphere</h1>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <button
                key={item}
                onClick={() => handleNavClick(item)}
                className="text-foreground hover:text-primary transition-colors"
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              className="rounded-full"
            >
              {darkMode ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </Button>

            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="rounded-full focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                    <Avatar>
                      <AvatarImage src={user.avatar || undefined} alt={user.name} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-2">
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setCurrentView('dashboard')}>
                    <User className="w-4 h-4 mr-2" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrentView('settings')}>
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => setCurrentView('auth')} className="bg-primary text-primary-foreground">
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
