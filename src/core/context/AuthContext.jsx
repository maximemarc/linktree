import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../config/app.config';
import { generateId } from '../utils/helpers';

const AuthContext = createContext(null);

/**
 * Génère un slug unique à partir du username
 */
const generateSlug = (username) => {
  return username
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

/**
 * Génère un lien aléatoire si l'utilisateur n'en choisit pas
 */
const generateRandomLink = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Contexte d'authentification
 * Gère les utilisateurs, la connexion, l'inscription
 */
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useLocalStorage(STORAGE_KEYS.AUTH_USER, null);
  const [users, setUsers] = useLocalStorage(STORAGE_KEYS.AUTH_USERS, []);
  const [isLoading, setIsLoading] = useState(true);

  // Vérifier l'authentification au chargement
  useEffect(() => {
    setIsLoading(false);
  }, []);

  /**
   * Inscription d'un nouvel utilisateur
   */
  const register = useCallback(({ username, email, password, customLink }) => {
    // Vérifier si l'email existe déjà
    if (users.some(u => u.email === email)) {
      return { success: false, error: 'Cet email est déjà utilisé' };
    }

    // Vérifier si le username existe déjà
    if (users.some(u => u.username === username)) {
      return { success: false, error: 'Ce nom d\'utilisateur est déjà pris' };
    }

    // Vérifier si le lien personnalisé existe déjà
    const linkSlug = customLink ? generateSlug(customLink) : generateRandomLink();
    if (users.some(u => u.linkSlug === linkSlug)) {
      return { success: false, error: 'Ce lien personnalisé est déjà utilisé' };
    }

    const newUser = {
      id: generateId(),
      username,
      email,
      password, // Note: En production, il faudrait hasher le mot de passe
      linkSlug,
      createdAt: new Date().toISOString(),
      isActive: true,
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser({
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      linkSlug: newUser.linkSlug,
    });

    return { success: true, user: newUser };
  }, [users, setUsers, setCurrentUser]);

  /**
   * Connexion d'un utilisateur
   */
  const login = useCallback(({ email, password }) => {
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      return { success: false, error: 'Email ou mot de passe incorrect' };
    }

    if (!user.isActive) {
      return { success: false, error: 'Ce compte est désactivé' };
    }

    setCurrentUser({
      id: user.id,
      username: user.username,
      email: user.email,
      linkSlug: user.linkSlug,
    });

    return { success: true, user };
  }, [users, setCurrentUser]);

  /**
   * Déconnexion
   */
  const logout = useCallback(() => {
    setCurrentUser(null);
  }, [setCurrentUser]);

  /**
   * Récupère un utilisateur par son slug de lien
   */
  const getUserByLinkSlug = useCallback((slug) => {
    return users.find(u => u.linkSlug === slug) || null;
  }, [users]);

  /**
   * Met à jour le lien personnalisé de l'utilisateur
   */
  const updateCustomLink = useCallback((newSlug) => {
    if (!currentUser) return { success: false, error: 'Non connecté' };

    const cleanSlug = generateSlug(newSlug);
    
    if (!cleanSlug) {
      return { success: false, error: 'Lien invalide' };
    }

    // Vérifier si le slug est déjà utilisé par un autre utilisateur
    if (users.some(u => u.linkSlug === cleanSlug && u.id !== currentUser.id)) {
      return { success: false, error: 'Ce lien est déjà utilisé' };
    }

    // Mettre à jour l'utilisateur
    setUsers(prev => prev.map(u => 
      u.id === currentUser.id ? { ...u, linkSlug: cleanSlug } : u
    ));

    setCurrentUser(prev => ({ ...prev, linkSlug: cleanSlug }));

    return { success: true, linkSlug: cleanSlug };
  }, [currentUser, users, setUsers, setCurrentUser]);

  /**
   * Vérifie si un lien est disponible
   */
  const isLinkAvailable = useCallback((slug) => {
    const cleanSlug = generateSlug(slug);
    if (!cleanSlug) return false;
    return !users.some(u => u.linkSlug === cleanSlug);
  }, [users]);

  /**
   * Génère une URL publique pour l'utilisateur
   */
  const getPublicUrl = useCallback((slug = null) => {
    const targetSlug = slug || currentUser?.linkSlug;
    if (!targetSlug) return null;
    return `/${targetSlug}`;
  }, [currentUser]);

  const value = {
    currentUser,
    isAuthenticated: !!currentUser,
    isLoading,
    login,
    register,
    logout,
    getUserByLinkSlug,
    updateCustomLink,
    isLinkAvailable,
    getPublicUrl,
    generateRandomLink,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook pour utiliser le contexte d'authentification
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};
