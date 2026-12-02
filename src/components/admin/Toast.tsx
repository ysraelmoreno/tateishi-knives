"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import s from "./Shell.module.css";

type Show = (msg: string) => void;
const ToastCtx = createContext<Show>(() => {});

/** Toast do painel (role=status): `useToast()("Salvo")`. Some sozinho em 3,2 s. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useCallback<Show>((m) => {
    setMsg(m);
    setShow(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShow(false), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className={`${s.toast} ${show ? s.show : ""}`} role="status" aria-live="polite">
        {msg}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
