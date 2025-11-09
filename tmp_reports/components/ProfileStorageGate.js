import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useAuth } from '../hooks';
import { hydrateProfileStorage, setActiveUserId } from '../shared';
export const ProfileStorageGate = ({ children }) => {
    const { currentUser } = useAuth();
    const [ready, setReady] = useState(false);
    useEffect(() => {
        let cancelled = false;
        const sync = async () => {
            if (!currentUser) {
                setActiveUserId(null);
                if (!cancelled)
                    setReady(true);
                return;
            }
            setReady(false);
            setActiveUserId(currentUser.id);
            try {
                await hydrateProfileStorage(currentUser.id);
            }
            catch (error) {
                console.error('profile_storage_hydration_failed', error);
            }
            finally {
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
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-slate-950 text-slate-200", children: _jsx("p", { children: "Loading your data\u2026" }) }));
    }
    return _jsx(_Fragment, { children: children });
};
