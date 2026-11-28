"use client";

/*
 * Mock session: remembers which demo account is signed in (browser storage only, no real security).
 * Replace with real authentication later; screens only use useSession().
 */
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { findUser } from "@/mock";
import type { User } from "@/types/domain";

const STORAGE_KEY = "sa-nest-demo-session";
const listeners = new Set<() => void>();

function read(): string | null {
  try { return window.localStorage.getItem(STORAGE_KEY); } catch { return null; }
}
function write(id: string | null) {
  try { if (id) window.localStorage.setItem(STORAGE_KEY, id); else window.localStorage.removeItem(STORAGE_KEY); } catch { /* storage blocked */ }
  listeners.forEach(listener => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}

interface Session { user: User | null; ready: boolean; signIn: (userId: string) => void; signOut: () => void }
const SessionContext = createContext<Session>({ user: null, ready: false, signIn: () => undefined, signOut: () => undefined });

export function SessionProvider({ children }: { children: React.ReactNode }) {
  // On the server there is no storage yet (undefined = not ready); in the browser it's the stored id or null.
  const userId = useSyncExternalStore<string | null | undefined>(subscribe, read, () => undefined);
  const signIn = useCallback((id: string) => write(id), []);
  const signOut = useCallback(() => write(null), []);
  const value = useMemo(() => ({ user: findUser(userId ?? null), ready: userId !== undefined, signIn, signOut }), [userId, signIn, signOut]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
