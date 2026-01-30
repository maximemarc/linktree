/**
 * Composant Logo
 * Affiche le logo WYD animé avec effet pulse et titre gradient
 */
const Logo = () => {
  return (
    <div className="text-center mb-8 fade-in-down stagger-1">
      <div className="logo-animated mb-6 inline-block">
        <svg width="200" height="120" viewBox="0 0 1000 600" xmlns="http://www.w3.org/2000/svg">
          <text 
            x="50%" 
            y="50%" 
            fontSize="300" 
            fill="#8A70FF" 
            textAnchor="middle" 
            dominantBaseline="middle" 
            fontWeight="900" 
            fontFamily="Arial, sans-serif"
          >
            WYD
          </text>
        </svg>
      </div>
    </div>
  );
};

export default Logo;
