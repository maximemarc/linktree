/**
 * Composant DescriptionCard
 * Carte glassmorphism contenant la description de WYD
 */
const DescriptionCard = () => {
  return (
    <div className="glass-card rounded-3xl p-6 md:p-8 mb-8 fade-in-up stagger-2">
      <p className="text-gray-300 text-base md:text-lg leading-relaxed">
        WYD est un <span className="text-purple-400 font-semibold">réseau social éthique</span> qui 
        réinvente l'économie de l'attention : chaque action vous rapporte des points convertibles en 
        avantages. Interface simple, gamifiée et transparente, sans algorithmes toxiques. {' '}
        <span className="text-cyan-400 font-semibold">Vie privée par conception</span>, publicité 
        100% opt-in et communautés personnalisées.
      </p>
    </div>
  );
};

export default DescriptionCard;
