import { useLocation, useNavigate } from 'react-router-dom';
import { useMotionSettings } from '@/utils/motion';

/**
 * Navegación compartida con soporte para document.startViewTransition cuando el movimiento está habilitado.
 */
export function useViewTransitionNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { reducedMotion } = useMotionSettings();

  const handleNavTransition = (e, targetPath) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (location.pathname === targetPath) return;
    if (
      !reducedMotion &&
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function'
    ) {
      e.preventDefault();
      document.startViewTransition(() => {
        navigate(targetPath);
      });
    }
  };

  return { location, reducedMotion, handleNavTransition };
}
