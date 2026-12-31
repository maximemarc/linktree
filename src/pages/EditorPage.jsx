import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../shared/ui/Button/Button';
import { ProfileEditor, SEOEditor } from '../features/profile/components';
import { AppearanceEditor } from '../features/appearance/components';
import { LinksEditor } from '../features/links/components';
import { WidgetsEditor } from '../features/widgets/components';

/**
 * Page d'édition
 * Gère l'édition du profil, des liens et de l'apparence
 */
export const EditorPage = () => {
  const { section = 'profile' } = useParams();
  const navigate = useNavigate();

  const sections = [
    { id: 'profile', label: '👤 Profil', description: 'Informations de base' },
    { id: 'links', label: '🔗 Liens', description: 'Gérer vos liens' },
    { id: 'appearance', label: '🎨 Apparence', description: 'Thèmes et styles' },
    { id: 'widgets', label: '🧩 Widgets', description: 'Modules additionnels' },
    { id: 'seo', label: '🔍 SEO', description: 'Référencement' }
  ];

  const currentSection = sections.find(s => s.id === section) || sections[0];

  // Rendu du contenu selon la section
  const renderContent = () => {
    switch (section) {
      case 'profile':
        return <ProfileEditor />;
      case 'links':
        return <LinksEditor />;
      case 'appearance':
        return <AppearanceEditor />;
      case 'widgets':
        return <WidgetsEditor />;
      case 'seo':
        return <SEOEditor />;
      default:
        return <ProfileEditor />;
    }
  };

  return (
    <div className="min-h-screen p-6" style={{ background: 'var(--color-background)' }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              {currentSection.label}
            </h1>
            <p style={{ color: 'var(--color-text-muted)' }}>
              {currentSection.description}
            </p>
          </div>
          <Button variant="ghost" onClick={() => navigate('/admin')}>
            ← Retour
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <nav className="space-y-2 sticky top-6">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => navigate(`/admin/edit/${s.id}`)}
                  className={`
                    w-full text-left px-4 py-3 rounded-xl transition-all duration-200
                    ${section === s.id 
                      ? 'bg-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary)]/25' 
                      : 'hover:bg-white/5 text-[var(--color-text)]'
                    }
                  `}
                >
                  <span className="font-medium">{s.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Contenu */}
          <div className="lg:col-span-3">
            <motion.div
              key={section}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
