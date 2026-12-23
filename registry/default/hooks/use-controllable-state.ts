"use client";

import * as React from "react";

export interface UseControllableStateParams<T> {
  prop?: T | undefined;
  defaultProp: T;
  onChange?: (state: T) => void;
}

export function useControllableState<T>({
  prop,
  defaultProp,
  onChange = () => {},
}: UseControllableStateParams<T>): [
  T,
  React.Dispatch<React.SetStateAction<T>>,
] {
  const [uncontrolledProp, setUncontrolledProp] =
    React.useState<T>(defaultProp);
  const isControlled = prop !== undefined;
  const value = isControlled ? prop : uncontrolledProp;

  const onChangeRef = React.useRef(onChange);
  React.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const setValue: React.Dispatch<React.SetStateAction<T>> = React.useCallback(
    (nextValue) => {
      if (isControlled) {
        const next =
          typeof nextValue === "function"
            ? (nextValue as (prevState: T) => T)(prop as T)
            : nextValue;
        if (!Object.is(next, prop)) {
          onChangeRef.current(next);
        }
      } else {
        setUncontrolledProp((prev) => {
          const next =
            typeof nextValue === "function"
              ? (nextValue as (prevState: T) => T)(prev)
              : nextValue;
          if (!Object.is(next, prev)) {
            onChangeRef.current(next);
          }
          return next;
        });
      }
    },
    [isControlled, prop],
  );

  return [value, setValue];
}
