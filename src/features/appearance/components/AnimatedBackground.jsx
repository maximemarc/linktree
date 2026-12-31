import { useMemo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Particule individuelle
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

/**
 * Orb de dégradé animé
 */
const GradientOrb = ({ variant, delay = 0 }) => {
  const variants = {
    1: {
      style: {
        width: '600px',
        height: '600px',
        background: 'linear-gradient(45deg, var(--color-primary), var(--color-secondary))',
        top: '-200px',
        left: '-200px'
      }
    },
    2: {
      style: {
        width: '500px',
        height: '500px',
        background: 'linear-gradient(135deg, var(--color-secondary), var(--color-accent))',
        bottom: '-150px',
        right: '-150px'
      }
    },
    3: {
      style: {
        width: '400px',
        height: '400px',
        background: 'linear-gradient(90deg, var(--color-accent), var(--color-primary))',
        top: '40%',
        left: '40%'
      }
    }
  };

  const config = variants[variant];

  return (
    <motion.div
      style={{
        ...config.style,
        position: 'absolute',
        borderRadius: '50%',
        filter: 'blur(80px)',
        opacity: 0.4,
        zIndex: 0
      }}
      animate={{
        x: [0, 50, -50, 0],
        y: [0, -50, 50, 0],
        scale: [1, 1.1, 0.9, 1]
      }}
      transition={{
        duration: 15,
        repeat: Infinity,
        ease: 'easeInOut',
        delay
      }}
    />
  );
};

/**
 * Générateur de particules aléatoires
 */
const useParticles = (count = 20) => {
  return useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      type: ['square', 'circle', 'triangle'][Math.floor(Math.random() * 3)],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5
    }));
  }, [count]);
};

/**
 * Arrière-plan animé avec différents modes
 *
 * Types supportés:
 * - 'particles': Particules flottantes + orbes (défaut)
 * - 'gradient': Dégradé animé en plein écran
 * - 'solid': Couleur unie (pas d'animation)
 * - 'image': Image personnalisée
 * - 'video': Vidéo en arrière-plan
 */
export const AnimatedBackground = ({ type = 'particles', theme }) => {
  const particles = useParticles(20);
  const [mounted, setMounted] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset image error when background value changes
  useEffect(() => {
    setImageError(false);
  }, [theme?.backgroundValue]);

  if (!mounted) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ background: 'var(--color-background)' }}
      />
    );
  }

  const backgroundValue = theme?.backgroundValue;

  // Rendu selon le type de fond
  switch (type) {
    case 'gradient':
      return (
        <div
          className="fixed inset-0 overflow-hidden z-0 pointer-events-none"
          style={{
            background: 'linear-gradient(-45deg, var(--color-primary), var(--color-secondary), var(--color-accent), var(--color-primary))',
            backgroundSize: '400% 400%',
            animation: 'gradient-shift 15s ease infinite'
          }}
        >
          <GradientOrb variant={1} delay={0} />
          <GradientOrb variant={2} delay={5} />
        </div>
      );

    case 'solid':
      return (
        <div
          className="fixed inset-0 z-0 pointer-events-none"
          style={{ background: 'var(--color-background)' }}
        />
      );

    case 'image':
      // If no backgroundValue or error, show fallback with particles
      if (!backgroundValue || imageError) {
        return (
          <div
            className="fixed inset-0 overflow-hidden z-0 pointer-events-none"
            style={{ background: 'var(--color-background)' }}
          >
            {/* Fallback: show gradient orbs when no image */}
            <GradientOrb variant={1} delay={0} />
            <GradientOrb variant={2} delay={5} />
            {!backgroundValue && (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-white/20 text-sm">Aucune image configurée</p>
              </div>
            )}
          </div>
        );
      }

      return (
        <div
          className="fixed inset-0 z-0 pointer-events-none bg-cover bg-center bg-fixed bg-no-repeat"
          style={{
            backgroundImage: `url(${backgroundValue})`,
            backgroundColor: 'var(--color-background)'
          }}
        >
          {/* Hidden img to detect errors */}
          <img
            src={backgroundValue}
            alt=""
            className="hidden"
            onError={() => setImageError(true)}
          />
          {/* Overlay pour améliorer la lisibilité */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 100%)'
            }}
          />
        </div>
      );

    case 'video':
      // If no backgroundValue, show fallback
      if (!backgroundValue) {
        return (
          <div
            className="fixed inset-0 overflow-hidden z-0 pointer-events-none"
            style={{ background: 'var(--color-background)' }}
          >
            <GradientOrb variant={1} delay={0} />
            <GradientOrb variant={2} delay={5} />
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-white/20 text-sm">Aucune vidéo configurée</p>
            </div>
          </div>
        );
      }

      return (
        <div className="fixed inset-0 z-0 pointer-events-none">
          <video
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
            onError={() => setImageError(true)}
          >
            <source src={backgroundValue} type="video/mp4" />
          </video>
          {/* Overlay pour améliorer la lisibilité */}
          <div
            className="absolute inset-0"
            style={{ background: 'rgba(0,0,0,0.4)' }}
          />
        </div>
      );

    case 'particles':
    default:
      return (
        <div
          className="fixed inset-0 overflow-hidden z-0 pointer-events-none"
          style={{ background: 'var(--color-background)' }}
        >
          {/* Orbes de couleur animés */}
          <GradientOrb variant={1} delay={0} />
          <GradientOrb variant={2} delay={5} />

          {/* Particules géométriques */}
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
  }
};
