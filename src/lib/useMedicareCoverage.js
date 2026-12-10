import { useSyncExternalStore } from "react";
import { getMedicareCoverage } from "../data/medicareCosts.js";

function subscribeToLocalDay(onChange) {
  let timer;
  function scheduleNextDay() {
    const next = new Date();
    const now = next.getTime();
    next.setHours(24, 0, 0, 0);
    timer = window.setTimeout(() => {
      onChange();
      scheduleNextDay();
    }, next.getTime() - now);
  }

  function resync() {
    window.clearTimeout(timer);
    onChange();
    scheduleNextDay();
  }

  scheduleNextDay();
  window.addEventListener("focus", resync);
  document.addEventListener("visibilitychange", resync);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("focus", resync);
    document.removeEventListener("visibilitychange", resync);
  };
}

const localDay = () => new Date().setHours(0, 0, 0, 0);
const staticDay = () => null;

export function useMedicareCoverage() {
  const day = useSyncExternalStore(subscribeToLocalDay, localDay, staticDay);
  return day === null ? null : getMedicareCoverage(new Date(day));
}
