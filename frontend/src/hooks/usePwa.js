import { useContext } from 'react';
import { PwaContext } from '../context/pwaContextObj';

export function usePwa() {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error('usePwa debe usarse dentro de PwaProvider');
  }
  return ctx;
}
