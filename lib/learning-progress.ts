"use client";
import { useEffect, useState } from "react";
import {
  normalizeLearningProgress,
  type LearningProgress as Progress,
} from "./learning-data";
const key = "avera-learning-progress";
function read(): Progress {
  try {
    return normalizeLearningProgress(
      JSON.parse(localStorage.getItem(key) || "{}"),
    );
  } catch {
    return {};
  }
}
export function useLearningProgress() {
  const [progress, setProgress] = useState<Progress>({}),
    [ready, setReady] = useState(false);
  useEffect(() => {
    setProgress(read());
    setReady(true);
    const sync = (e: StorageEvent) => {
      if (e.key === key) setProgress(read());
    };
    addEventListener("storage", sync);
    return () => removeEventListener("storage", sync);
  }, []);
  function complete(id: string, step: number) {
    setProgress((previous) => {
      const next = {
        ...previous,
        [id]: [...new Set([...(previous[id] || []), step])],
      };
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
      return next;
    });
  }
  return { progress, ready, complete };
}
