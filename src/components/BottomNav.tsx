import { BarChart3, Disc, Dumbbell, LayoutList, Settings } from 'lucide-react';
import { AppTab } from '../types/workout';

interface BottomNavProps {
  activeTab: AppTab;
  hasActiveWorkout: boolean;
  onSelectTab: (tab: AppTab) => void;
}

export function BottomNav({
  activeTab,
  hasActiveWorkout,
  onSelectTab,
}: BottomNavProps) {
  const items: { id: AppTab; label: string; icon: typeof Dumbbell }[] = [
    { id: 'train', label: hasActiveWorkout ? 'Workout' : 'Train', icon: Dumbbell },
    { id: 'templates', label: 'Templates', icon: LayoutList },
    { id: 'history', label: 'History', icon: BarChart3 },
    { id: 'plates', label: 'Plates', icon: Disc },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-canvas/95 backdrop-blur-md border-t border-hairline pb-safe"
      aria-label="Mobile Navigation"
    >
      <div className="grid grid-cols-5 h-[60px] items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive ? 'text-accent' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
