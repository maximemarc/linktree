import { useState, useEffect } from 'react';

/**
 * Hook personnalisé pour générer des particules géométriques aléatoires
 * @param {number} count - Nombre de particules à générer
 * @returns {Array} Tableau de particules avec leurs propriétés
 */
export const useParticles = (count = 15) => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const newParticles = [];
    const types = ['square', 'circle', 'triangle'];
    
    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: i,
        type: types[Math.floor(Math.random() * types.length)],
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 5
      });
    }
    
    setParticles(newParticles);
  }, [count]);

  return particles;
};
