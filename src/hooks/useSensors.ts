"use client";

import { useEffect, useRef, useCallback } from "react";

export function useWakeLock() {
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const acquire = useCallback(async () => {
    if (!("wakeLock" in navigator)) return false;
    try {
      wakeLockRef.current = await navigator.wakeLock.request("screen");
      return true;
    } catch { return false; }
  }, []);

  const release = useCallback(async () => {
    if (wakeLockRef.current) {
      await wakeLockRef.current.release();
      wakeLockRef.current = null;
    }
  }, []);

  useEffect(() => {
    // Re-acquire on visibility change (screen lock / unlock)
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && wakeLockRef.current === null) acquire();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => { document.removeEventListener("visibilitychange", handleVisibility); release(); };
  }, [acquire, release]);

  return { acquire, release };
}

export function useVibrate() {
  const vibrate = useCallback((pattern: number | number[] = 100) => {
    if ("vibrate" in navigator) navigator.vibrate(pattern);
  }, []);
  return { vibrate };
}

export function useNotifications() {
  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return false;
    if (Notification.permission === "granted") return true;
    const result = await Notification.requestPermission();
    return result === "granted";
  }, []);

  const notify = useCallback((title: string, body: string) => {
    if (Notification.permission === "granted") {
      new Notification(title, { body, icon: "/favicon.ico", badge: "/favicon.ico" });
    }
  }, []);

  return { requestPermission, notify };
}
