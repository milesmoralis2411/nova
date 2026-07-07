"use client";

import * as React from "react";

/** Returns a debounced copy of `value` that updates at most once per `delay` ms. */
export function useDebouncedValue<T>(value: T, delay = 500): T {
  const [debounced, setDebounced] = React.useState(value);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
