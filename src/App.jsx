import { AppRoutes } from '@/routes/AppRoutes';
import { useTheme } from '@/hooks/useTheme';

export default function App() {
  useTheme();
  return <AppRoutes />;
}
