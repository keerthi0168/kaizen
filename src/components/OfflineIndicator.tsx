import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-4 left-4 z-40 rounded-xl border border-accent/50 bg-surface/95 backdrop-blur-md px-3.5 py-2 text-xs font-medium text-zinc-100 shadow-lg flex items-center gap-2"
      role="status"
    >
      <WifiOff className="w-3.5 h-3.5 text-accent shrink-0" />
      <span>Offline Mode · Saved locally</span>
    </div>
  );
}
