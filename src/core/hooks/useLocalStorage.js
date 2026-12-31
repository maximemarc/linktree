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

  // Ref pour suivre si la mise à jour vient de ce hook
  const isUpdating = useRef(false);
  const updateTimeout = useRef(null);

  // Fonction de mise à jour qui persiste dans localStorage
  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // Éviter les mises à jour inutiles
      if (JSON.stringify(valueToStore) === JSON.stringify(storedValue)) {
        return;
      }
      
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
  }, [key, storedValue]);

  // Supprimer la valeur du localStorage
  const removeValue = useCallback(() => {
    try {
      setStoredValue(initialValue);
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
          // Vérifier que la valeur est différente avant de mettre à jour
          if (JSON.stringify(newValue) !== JSON.stringify(storedValue)) {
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
  }, [key, storedValue]);

  return [storedValue, setValue, removeValue];
};
