"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** Cycles 0..length-1 on a fixed interval. */
export function useCycle(length: number, ms: number): number {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % length), ms);
    return () => clearInterval(id);
  }, [length, ms]);
  return index;
}

/** Steps through phases with per-phase durations in ms, looping forever. */
export function usePhases(durations: readonly number[]): number {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    let index = 0;
    let id: ReturnType<typeof setTimeout>;
    const next = () => {
      id = setTimeout(() => {
        index = (index + 1) % durations.length;
        setPhase(index);
        next();
      }, durations[index]);
    };
    next();
    return () => clearTimeout(id);
  }, [durations]);
  return phase;
}

export interface StoryPhases {
  phase: number;
  running: boolean;
  takeOver: () => void;
  replay: () => void;
}

/** Play-once phases for animated demos. */
export function useStoryPhases(durations: readonly number[]): StoryPhases {
  const [phase, setPhase] = useState(0);
  const [isRunning, setRunning] = useState(true);
  const [epoch, setEpoch] = useState(0);
  const running = isRunning && durations.length > 1;

  const [syncedRun, setSyncedRun] = useState({ running, epoch });
  if (syncedRun.running !== running || syncedRun.epoch !== epoch) {
    setSyncedRun({ running, epoch });
    if (running) setPhase(0);
  }

  useEffect(() => {
    if (!running) return;
    let index = 0;
    let id: ReturnType<typeof setTimeout>;
    const next = () => {
      id = setTimeout(() => {
        index += 1;
        setPhase(index);
        if (index >= durations.length - 1) {
          setRunning(false);
          return;
        }
        next();
      }, durations[index]);
    };
    next();
    return () => clearTimeout(id);
  }, [durations, running, epoch]);

  const takeOver = useCallback(() => setRunning(false), []);
  const replay = useCallback(() => {
    setRunning(true);
    setEpoch((e) => e + 1);
  }, []);

  return { phase, running, takeOver, replay };
}

/** Elapsed tenths of a second while `running`. */
export function useElapsed(running: boolean): number {
  const [tenths, setTenths] = useState(0);
  const [syncedRunning, setSyncedRunning] = useState(running);

  if (syncedRunning !== running) {
    setSyncedRunning(running);
    if (running) setTenths(0);
  }

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTenths((t) => t + 1), 100);
    return () => clearInterval(id);
  }, [running]);
  return tenths;
}

export interface WordStream {
  words: string[];
  count: number;
  streaming: boolean;
  restart: () => void;
}

export function useWordStream(
  text: string,
  {
    interval = 70,
    startDelay = 600,
  }: { interval?: number; startDelay?: number } = {},
): WordStream {
  const words = useMemo(() => text.split(" "), [text]);
  const [count, setCount] = useState(0);
  const [restartKey, setRestartKey] = useState(0);
  const countRef = useRef(0);

  const restart = useCallback(() => {
    countRef.current = 0;
    setCount(0);
    setRestartKey((current) => current + 1);
  }, []);

  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = countRef.current;
      if (current >= words.length) return;
      const jitter = ((current * 7919) % 5) / 4;
      id = setTimeout(
        () => {
          countRef.current = current + 1;
          setCount(current + 1);
          tick();
        },
        interval * (0.6 + jitter),
      );
    };
    id = setTimeout(tick, startDelay);
    return () => clearTimeout(id);
  }, [words, interval, startDelay, restartKey]);

  return {
    words,
    count,
    streaming: count < words.length,
    restart,
  };
}

export function useTypedText(
  text: string,
  {
    interval = 38,
    holdDelay = 1800,
    startDelay = 800,
  }: { interval?: number; holdDelay?: number; startDelay?: number } = {},
): { typed: string; done: boolean } {
  const [length, setLength] = useState(0);
  const lengthRef = useRef(0);

  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = lengthRef.current;
      if (current >= text.length) {
        id = setTimeout(() => {
          lengthRef.current = 0;
          setLength(0);
          id = setTimeout(tick, startDelay);
        }, holdDelay);
        return;
      }
      id = setTimeout(() => {
        lengthRef.current = current + 1;
        setLength(current + 1);
        tick();
      }, interval);
    };
    id = setTimeout(tick, startDelay);
    return () => clearTimeout(id);
  }, [text, interval, holdDelay, startDelay]);

  return { typed: text.slice(0, length), done: length >= text.length };
}

export function formatSeconds(tenths: number): string {
  return `${Math.floor(tenths / 10)}s`;
}
