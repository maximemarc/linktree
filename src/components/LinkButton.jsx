import { useState } from 'react';

/**
 * Composant LinkButton
 * Bouton de lien social individuel avec animations hover
 */
const LinkButton = ({ title, url, icon, className, index }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`link-btn ${className} slide-in stagger-${index + 3} btn btn-lg w-full text-white font-bold text-lg rounded-2xl border-2 flex items-center justify-center gap-3 h-16`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <span 
        className="text-2xl" 
        style={{
          transform: isHovered ? 'scale(1.2) rotate(10deg)' : 'scale(1) rotate(0deg)',
          transition: 'transform 0.3s ease'
        }}
        dangerouslySetInnerHTML={{ __html: icon }}
      />
      {title}
    </a>
  );
};

export default LinkButton;
