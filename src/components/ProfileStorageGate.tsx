import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { useAuth } from '../hooks';
import { hydrateProfileStorage, setActiveUserId } from '../shared';

type Props = {
  children: ReactNode;
};

export const ProfileStorageGate = ({ children }: Props) => {
  const { currentUser } = useAuth();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const sync = async () => {
      if (!currentUser) {
        setActiveUserId(null);
        if (!cancelled) setReady(true);
        return;
      }
      setReady(false);
      setActiveUserId(currentUser.id);
      try {
        await hydrateProfileStorage(currentUser.id);
      } catch (error) {
        console.error('profile_storage_hydration_failed', error);
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    };
    sync();
    return () => {
      cancelled = true;
    };
  }, [currentUser?.id]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-200">
        <p>Loading your data…</p>
      </div>
    );
  }

  return <>{children}</>;
};
