import Particle from './Particle';

/**
 * Composant AnimatedBackground
 * Gère l'arrière-plan animé avec dégradés et particules
 */
const AnimatedBackground = ({ particles }) => {
  return (
    <div className="animated-bg">
      <div className="gradient-orb orb-1"></div>
      <div className="gradient-orb orb-2"></div>
      <div className="gradient-orb orb-3"></div>
      
      {particles.map(particle => (
        <Particle 
          key={particle.id}
          type={particle.type}
          x={particle.x}
          y={particle.y}
          delay={particle.delay}
        />
      ))}
    </div>
  );
};

export default AnimatedBackground;
