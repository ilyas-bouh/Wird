import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { PortionMode } from '../lib/ranges';

type Value = {
  /** true once the saved position has been read from storage */
  ready: boolean;
  /** 0-based thumn the Reader is showing (saved, so the app reopens where you stopped) */
  thumnIndex: number;
  setThumnIndex: (v: number | ((p: number) => number)) => void;
  /** whether the Tafsir tab shows the thumn or the whole rub' containing it */
  mode: PortionMode;
  setMode: (m: PortionMode) => void;
};

const KEY = 'wird.portion';
const INDEX_KEY = 'wird.portion.index';
const Ctx = createContext<Value>({ ready: false, thumnIndex: 0, setThumnIndex: () => {}, mode: 'thumn', setMode: () => {} });

/** The portion being read, shared by the Reader and Tafsir tabs. */
export function PortionProvider({ children }: { children: ReactNode }) {
  const [thumnIndex, setThumnIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [mode, setModeState] = useState<PortionMode>('thumn'); // a thumn (1/8 hizb) a day by default
  useEffect(() => {
    AsyncStorage.multiGet([KEY, INDEX_KEY])
      .then(([[, m], [, i]]) => {
        if (m === 'thumn' || m === 'rub') setModeState(m);
        const n = Number(i);
        if (i !== null && Number.isInteger(n) && n >= 0 && n < 480) setThumnIndex(n);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready) AsyncStorage.setItem(INDEX_KEY, String(thumnIndex)).catch(() => {});
  }, [thumnIndex, ready]);
  const setMode = useCallback((m: PortionMode) => {
    setModeState(m);
    AsyncStorage.setItem(KEY, m).catch(() => {});
  }, []);
  const value = useMemo(() => ({ ready, thumnIndex, setThumnIndex, mode, setMode }), [ready, thumnIndex, mode, setMode]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const usePortion = () => useContext(Ctx);
