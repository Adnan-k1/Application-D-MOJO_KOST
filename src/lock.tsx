import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PIN_KEY = 'kos-app-pin';
const GRACE_MS = 60_000; // aplikasi terkunci lagi jika ditinggal lebih dari 1 menit

type Ctx = {
  loaded: boolean;
  hasPin: boolean;
  locked: boolean;
  checkPin: (p: string) => boolean;
  setPin: (p: string | null) => Promise<void>;
  unlock: () => void;
};

const LockCtx = createContext<Ctx>(null as unknown as Ctx);
export const useLock = () => useContext(LockCtx);

export function LockProvider({ children }: { children: React.ReactNode }) {
  const [pin, setPinState] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [locked, setLocked] = useState(false);
  const pinRef = useRef<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(PIN_KEY)
      .then((p) => {
        pinRef.current = p;
        setPinState(p);
        if (p) setLocked(true);
      })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    let leftAt = 0;
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') {
        if (leftAt && pinRef.current && Date.now() - leftAt > GRACE_MS) setLocked(true);
        leftAt = 0;
      } else if (!leftAt) {
        leftAt = Date.now();
      }
    });
    return () => sub.remove();
  }, []);

  const setPin = useCallback(async (p: string | null) => {
    if (p) await AsyncStorage.setItem(PIN_KEY, p);
    else await AsyncStorage.removeItem(PIN_KEY);
    pinRef.current = p;
    setPinState(p);
    setLocked(false);
  }, []);

  const checkPin = useCallback((p: string) => p === pinRef.current, []);
  const unlock = useCallback(() => setLocked(false), []);

  return (
    <LockCtx.Provider value={{ loaded, hasPin: !!pin, locked, checkPin, setPin, unlock }}>
      {children}
    </LockCtx.Provider>
  );
}