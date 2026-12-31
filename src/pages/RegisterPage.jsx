import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../shared/ui/Button/Button';
import { Card } from '../shared/ui/Card/Card';
import { Input } from '../shared/ui/Input/Input';
import { useAuth } from '../core/context/AuthContext';

/**
 * Page d'inscription
 */
export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, isLinkAvailable, generateRandomLink } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    customLink: '',
    useCustomLink: false
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [linkStatus, setLinkStatus] = useState({ available: null, message: '' });

  // Vérifier la disponibilité du lien
  const checkLinkAvailability = (value) => {
    if (!value || value.length < 3) {
      setLinkStatus({ available: false, message: 'Minimum 3 caractères' });
      return;
    }
    
    const available = isLinkAvailable(value);
    setLinkStatus({
      available,
      message: available ? '✓ Lien disponible' : '✗ Lien déjà utilisé'
    });
  };

  const handleCustomLinkChange = (e) => {
    const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setFormData({ ...formData, customLink: value });
    checkLinkAvailability(value);
  };

  const handleNextStep = () => {
    setError('');
    
    if (step === 1) {
      if (!formData.username || formData.username.length < 3) {
        setError('Le nom d\'utilisateur doit faire au moins 3 caractères');
        return;
      }
      if (!formData.email || !formData.email.includes('@')) {
        setError('Veuillez entrer un email valide');
        return;
      }
      if (!formData.password || formData.password.length < 6) {
        setError('Le mot de passe doit faire au moins 6 caractères');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Les mots de passe ne correspondent pas');
        return;
      }
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Si lien personnalisé, vérifier qu'il est disponible
    if (formData.useCustomLink && formData.customLink) {
      if (!linkStatus.available) {
        setError('Ce lien n\'est pas disponible');
        setIsLoading(false);
        return;
      }
    }

    const result = register({
      username: formData.username,
      email: formData.email,
      password: formData.password,
      customLink: formData.useCustomLink ? formData.customLink : generateRandomLink()
    });

    if (result.success) {
      navigate('/admin');
    } else {
      setError(result.error);
    }

    setIsLoading(false);
  };

  const getPublicUrl = (slug) => {
    return `${window.location.origin}/${slug}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[var(--color-background)] to-[var(--color-surface)]">
      <Helmet>
        <title>Inscription - MediaLink</title>
        <meta name="description" content="Créez votre compte MediaLink gratuitement et commencez à partager vos liens." />
      </Helmet>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-3xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
            <svg className="w-7 h-7 text-[var(--color-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.34 8.374" />
            </svg>
            MediaLink
          </Link>
          <h1 className="text-2xl font-bold mt-4 mb-2">Créer un compte</h1>
          <p className="text-[var(--color-text-muted)]">
            Rejoignez-nous et créez votre page de liens.
          </p>
        </div>

        {/* Indicateur d'étapes */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
            step >= 1 ? 'bg-[var(--color-primary)] text-white' : 'bg-white/10 text-[var(--color-text-muted)]'
          }`}>
            1
          </div>
          <div className={`w-16 h-1 rounded ${step >= 2 ? 'bg-[var(--color-primary)]' : 'bg-white/10'}`} />
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
            step >= 2 ? 'bg-[var(--color-primary)] text-white' : 'bg-white/10 text-[var(--color-text-muted)]'
          }`}>
            2
          </div>
        </div>

        <Card glass className="p-8">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <Input
                  label="Nom d'utilisateur"
                  placeholder="votre_nom"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  helper="Ce sera votre nom affiché sur votre page"
                  fullWidth
                  required
                />

                <Input
                  label="Email"
                  type="email"
                  placeholder="vous@exemple.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  fullWidth
                  required
                />

                <Input
                  label="Mot de passe"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  helper="Minimum 6 caractères"
                  fullWidth
                  required
                />

                <Input
                  label="Confirmer le mot de passe"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  fullWidth
                  required
                />

                {error && (
                  <motion.p
                    role="alert"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-red-400 text-sm text-center"
                  >
                    {error}
                  </motion.p>
                )}

                <Button
                  variant="primary"
                  fullWidth
                  size="lg"
                  onClick={handleNextStep}
                >
                  Continuer →
                </Button>
              </motion.div>
            ) : (
              <motion.form
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                <div>
                  <label className="flex items-center gap-3 p-4 rounded-xl bg-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.useCustomLink}
                      onChange={(e) => {
                        setFormData({ ...formData, useCustomLink: e.target.checked });
                        if (!e.target.checked) {
                          setLinkStatus({ available: null, message: '' });
                        }
                      }}
                      className="w-5 h-5 rounded border-white/20 bg-white/10 text-[var(--color-primary)]"
                    />
                    <div>
                      <p className="font-medium">Personnaliser mon lien</p>
                      <p className="text-sm text-[var(--color-text-muted)]">
                        Choisir un lien personnalisé (optionnel)
                      </p>
                    </div>
                  </label>
                </div>

                {formData.useCustomLink ? (
                  <div>
                    <Input
                      label="Votre lien personnalisé"
                      placeholder="mon-lien"
                      value={formData.customLink}
                      onChange={handleCustomLinkChange}
                      helper="Lettres, chiffres et tirets uniquement"
                      fullWidth
                    />
                    
                    {formData.customLink && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`mt-2 text-sm ${
                          linkStatus.available ? 'text-green-400' : 'text-red-400'
                        }`}
                      >
                        {linkStatus.message}
                      </motion.div>
                    )}

                    {linkStatus.available && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-3 p-3 rounded-lg bg-white/5 text-sm"
                      >
                        <p className="text-[var(--color-text-muted)]">Votre URL sera :</p>
                        <p className="font-mono text-[var(--color-primary)]">
                          {getPublicUrl(formData.customLink)}
                        </p>
                      </motion.div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-white/5">
                    <p className="text-[var(--color-text-muted)] text-sm mb-1">
                      Un lien automatique sera généré pour vous :
                    </p>
                    <p className="font-mono text-sm text-[var(--color-primary)]">
                      {getPublicUrl('xxxxxxxx')}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-2">
                      Vous pourrez le modifier plus tard dans les paramètres.
                    </p>
                  </div>
                )}

                {error && (
                  <motion.p
                    role="alert"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-red-400 text-sm text-center"
                  >
                    {error}
                  </motion.p>
                )}

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStep(1)}
                  >
                    ← Retour
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    size="lg"
                    isLoading={isLoading}
                  >
                    Créer mon compte
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-6 text-center">
            <p className="text-[var(--color-text-muted)] text-sm">
              Déjà un compte ?{' '}
              <Link 
                to="/login" 
                className="text-[var(--color-primary)] hover:underline"
              >
                Se connecter
              </Link>
            </p>
          </div>
        </Card>

        {/* Retour à l'accueil */}
        <div className="mt-6 text-center">
          <Link 
            to="/" 
            className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
          >
            ← Retour à l'accueil
          </Link>
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 py-4 text-center text-xs text-[var(--color-text-muted)]">
        <p>&copy; {new Date().getFullYear()} MediaLink. Tous droits réservés.</p>
      </footer>
    </div>
  );
};
