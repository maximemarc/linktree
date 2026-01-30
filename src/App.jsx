import AnimatedBackground from './components/AnimatedBackground';
import Logo from './components/Logo';
import DescriptionCard from './components/DescriptionCard';
import LinksList from './components/LinksList';
import Footer from './components/Footer';
import { useParticles } from './hooks/useParticles';
import { links } from './data/links';

/**
 * Composant principal App
 * Orchestre tous les composants de l'application
 */
function App() {
  // Génère 15 particules aléatoires
  const particles = useParticles(15);

  return (
    <>
      {/* Arrière-plan animé avec dégradés et particules */}
      <AnimatedBackground particles={particles} />

      {/* Contenu principal */}
      <div className="content-container min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          {/* Logo WYD animé */}
          <Logo />

          {/* Carte de description */}
          <DescriptionCard />

          {/* Liste des liens sociaux */}
          <LinksList links={links} />

          {/* Footer avec copyright */}
          <Footer />
        </div>
      </div>
    </>
  );
}

export default App;
