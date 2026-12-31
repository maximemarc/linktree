import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Hook pour persister des données dans localStorage
 * avec synchronisation entre onglets
 * 
 * @param {string} key - Clé de stockage
 * @param {any} initialValue - Valeur initiale
 * @returns {[any, Function]} - [valeur, fonction de mise à jour]
 */
export const useLocalStorage = (key, initialValue) => {
  // Récupérer la valeur initiale
  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Refs pour garder setValue stable (pas de re-création à chaque render)
  const storedValueRef = useRef(storedValue);
  const isUpdating = useRef(false);
  const updateTimeout = useRef(null);

  // Garder le ref synchronisé avec le state
  storedValueRef.current = storedValue;

  // Fonction de mise à jour STABLE - ne dépend que de `key`
  const setValue = useCallback((value) => {
    try {
      const current = storedValueRef.current;
      const valueToStore = value instanceof Function ? value(current) : value;

      // Éviter les mises à jour inutiles
      if (JSON.stringify(valueToStore) === JSON.stringify(current)) {
        return;
      }

      storedValueRef.current = valueToStore;
      setStoredValue(valueToStore);

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));

        // Marquer qu'on est en train de mettre à jour
        isUpdating.current = true;

        // Dispatcher un événement pour synchroniser les onglets
        window.dispatchEvent(new StorageEvent('storage', {
          key,
          newValue: JSON.stringify(valueToStore)
        }));

        // Reset le flag après un délai
        if (updateTimeout.current) {
          clearTimeout(updateTimeout.current);
        }
        updateTimeout.current = setTimeout(() => {
          isUpdating.current = false;
        }, 100);
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key]);

  // Supprimer la valeur du localStorage
  const removeValue = useCallback(() => {
    try {
      setStoredValue(initialValue);
      storedValueRef.current = initialValue;
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  // Écouter les changements d'autres onglets
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === key && event.newValue) {
        // Ignorer les événements qu'on a dispatch nous-mêmes
        if (isUpdating.current) {
          return;
        }

        try {
          const newValue = JSON.parse(event.newValue);
          // Comparer via ref pour éviter les closures stale
          if (JSON.stringify(newValue) !== JSON.stringify(storedValueRef.current)) {
            storedValueRef.current = newValue;
            setStoredValue(newValue);
          }
        } catch (error) {
          console.error(`Error parsing localStorage change for key "${key}":`, error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      if (updateTimeout.current) {
        clearTimeout(updateTimeout.current);
      }
    };
  }, [key]);

  return [storedValue, setValue, removeValue];
};
