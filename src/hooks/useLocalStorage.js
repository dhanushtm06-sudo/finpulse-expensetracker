import { useCallback, useEffect, useRef, useState } from 'react';

function resolveInitial(initialValue) {
  return typeof initialValue === 'function' ? initialValue() : initialValue;
}

function readFromStorage(key, initialValue, validate, sanitize) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { value: resolveInitial(initialValue), shouldPersist: false };
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === '') {
      return { value: resolveInitial(initialValue), shouldPersist: true };
    }

    const parsed = JSON.parse(raw);
    if (validate && !validate(parsed)) {
      console.warn(`Invalid data format in localStorage for "${key}". Falling back to defaults.`);
      return { value: resolveInitial(initialValue), shouldPersist: false };
    }

    const finalValue = sanitize ? sanitize(parsed) : parsed;
    return { value: finalValue, shouldPersist: false };
  } catch (error) {
    console.warn(`Failed to parse localStorage key "${key}":`, error);
    return { value: resolveInitial(initialValue), shouldPersist: false };
  }
}

/**
 * Reusable localStorage persistence hook.
 * Safely handles missing, empty, or malformed JSON and avoids unnecessary writes.
 */
export function useLocalStorage(key, initialValue, options = {}) {
  const { validate, sanitize } = options;
  const initialRef = useRef({ initialValue, validate, sanitize });
  const needsInitialWriteRef = useRef(false);

  const [storedValue, setStoredValue] = useState(() => {
    const { value, shouldPersist } = readFromStorage(
      key,
      initialRef.current.initialValue,
      initialRef.current.validate,
      initialRef.current.sanitize
    );
    needsInitialWriteRef.current = shouldPersist;
    return value;
  });

  const lastSerializedRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;

    try {
      const serialized = JSON.stringify(storedValue);
      if (!needsInitialWriteRef.current && lastSerializedRef.current === null) {
        lastSerializedRef.current = serialized;
        return;
      }

      if (lastSerializedRef.current === serialized) {
        return;
      }

      window.localStorage.setItem(key, serialized);
      lastSerializedRef.current = serialized;
      needsInitialWriteRef.current = false;
    } catch (error) {
      console.warn(`Unable to write localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  const setValue = useCallback((valueOrUpdater) => {
    needsInitialWriteRef.current = true;
    setStoredValue((prev) =>
      typeof valueOrUpdater === 'function' ? valueOrUpdater(prev) : valueOrUpdater
    );
  }, []);

  return [storedValue, setValue];
}
