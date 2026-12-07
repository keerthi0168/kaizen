import { AppTab } from '../types/workout';

interface TopBarProps {
  activeTab: AppTab;
  hasActiveWorkout: boolean;
  onSelectTab: (tab: AppTab) => void;
  onExportCSV: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'train', label: 'Train' },
  { id: 'templates', label: 'Templates' },
  { id: 'history', label: 'History' },
  { id: 'plates', label: 'Plates' },
  { id: 'settings', label: 'Settings' },
];

export function TopBar({
  activeTab,
  hasActiveWorkout,
  onSelectTab,
  onExportCSV,
}: TopBarProps) {
  return (
    <header className="border-b border-hairline bg-canvas/95">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('train')}
          className="font-display text-2xl font-bold tracking-wider text-zinc-50 hover:text-accent transition-colors whitespace-nowrap shrink-0"
        >
          KAIZEN
        </button>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[40px] px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'border-accent text-zinc-50'
                    : 'border-transparent text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {item.id === 'train' && hasActiveWorkout ? 'Active Workout' : item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onExportCSV}
            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-surface hover:bg-surface-raised border border-hairline text-xs font-semibold text-zinc-100 transition-colors whitespace-nowrap shrink-0"
          >
            Export CSV
          </button>
        </div>
      </div>
    </header>
  );
}
