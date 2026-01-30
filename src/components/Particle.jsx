/**
 * Composant Particle
 * Affiche une particule géométrique animée (carré, cercle ou triangle)
 */
const Particle = ({ type, delay, x, y }) => {
  const shapes = {
    square: 'particle-square',
    circle: 'particle-circle',
    triangle: 'particle-triangle'
  };

  return (
    <div 
      className={`particle ${shapes[type]}`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        animationDelay: `${delay}s`
      }}
    />
  );
};

export default Particle;
