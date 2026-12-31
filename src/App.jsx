import { AppRoutes } from './routes/AppRoutes';

/**
 * Composant principal de l'application
 * Les providers (Auth, Theme) sont dans AppRoutes pour avoir accès au Router
 */
function App() {
  return <AppRoutes />;
}

export default App;
