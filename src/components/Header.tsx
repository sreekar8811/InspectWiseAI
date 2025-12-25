import { Building2, Home, ClipboardCheck, History, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  currentView: 'home' | 'inspection' | 'dashboard' | 'history';
  onNavigate: (view: 'home' | 'inspection' | 'dashboard' | 'history') => void;
}

export function Header({ currentView, onNavigate }: HeaderProps) {
  const navItems = [
    { id: 'home' as const, label: 'New Inspection', icon: Home },
    { id: 'inspection' as const, label: 'Current Inspection', icon: ClipboardCheck },
    { id: 'dashboard' as const, label: 'Findings', icon: Building2 },
    { id: 'history' as const, label: 'History', icon: History },
  ];

  return (
    <header className="bg-header text-header-foreground sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
              <Building2 className="w-6 h-6 text-accent-foreground" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight">InspectAI</h1>
              <p className="text-xs text-header-foreground/60">Building Inspection Workspace</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  currentView === item.id
                    ? 'bg-accent text-accent-foreground'
                    : 'text-header-foreground/70 hover:text-header-foreground hover:bg-header-foreground/10'
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </nav>

          {/* Settings */}
          <button className="p-2 rounded-lg text-header-foreground/70 hover:text-header-foreground hover:bg-header-foreground/10 transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile Navigation */}
        <nav className="md:hidden flex items-center gap-1 pb-3 overflow-x-auto">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap',
                currentView === item.id
                  ? 'bg-accent text-accent-foreground'
                  : 'text-header-foreground/70 hover:text-header-foreground'
              )}
            >
              <item.icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
