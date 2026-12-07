import React, { Suspense } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import Button from '@/components/Button';
import Banner from '@/components/Banner';
import { useStation } from '@/context/StationContext';
import { usePwa } from '@/hooks/usePwa';
import { MOBILE_NAV_ITEMS, MORE_SECTION_ROUTES } from '@/config/navigation';
import { useViewTransitionNav } from '@/hooks/useViewTransitionNav';
import { TEXTOS } from '@/i18n/textos.es';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function MainLayout() {
  const { location, handleNavTransition } = useViewTransitionNav();
  const { demoState, exitDemo } = useStation();
  const { needRefresh, applyAppUpdate } = usePwa();
  const isMoreActive = MORE_SECTION_ROUTES.includes(location.pathname);

  return (
    <div className="flex min-h-screen bg-bg text-ink qw-app-shell">
      <a href="#main-content" className="skip-link">
        Saltar al contenido
      </a>

      {/* Menú lateral solo en escritorio (>= 768 px) */}
      <Sidebar />

      {/* Área principal */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="sticky top-0 z-30 w-full">
          {/* Banner fijo de Modo Demostración cuando un ejemplo esté activo */}
          {demoState.active && (
            <div
              role="status"
              className="w-full bg-brand text-on-brand border-b border-brand-hover px-4 py-2 md:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
            >
              <div className="flex items-center gap-2 text-label font-bold">
                <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{TEXTOS.encabezado.bannerDemo}</span>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={exitDemo}
                className="self-start sm:self-auto shrink-0"
              >
                {TEXTOS.acciones.salirDemo}
              </Button>
            </div>
          )}

          <Header />

          {needRefresh && (
            <Banner
              fullWidthBar
              variant="info"
              icon={RefreshCw}
              message="Hay una versión nueva de Qasa"
              actionLabel={TEXTOS.acciones.actualizar}
              actionIcon={RefreshCw}
              onAction={applyAppUpdate}
            />
          )}
        </div>

        <main id="main-content" tabIndex={-1} className="flex-1 bg-bg pb-24 md:pb-8 qw-main-view focus:outline-none">
          <div key={location.pathname} className="page-crossfade">
            <Suspense
              fallback={
                <div
                  aria-label="Cargando pantalla"
                  className="w-full max-w-6xl mx-auto px-4 md:px-6 pt-6 space-y-4"
                >
                  <div className="h-8 w-48 rounded-lg bg-surface border border-line skeleton-pulse" />
                  <div className="h-32 w-full rounded-xl bg-surface border border-line skeleton-pulse" />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </div>
        </main>

        {/* Barra de navegación inferior fija en móvil (< 768 px), alto mínimo 56 px */}
        <nav
          aria-label={TEXTOS.nav.ariaMovil}
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-line px-2 py-1 flex flex-row gap-1 [&>*]:flex-1 qw-mobile-nav"
        >
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={(e) => handleNavTransition(e, item.path)}
                className={({ isActive }) => {
                  const active = item.matchMore ? isMoreActive : isActive;
                  return `relative flex flex-col items-center justify-center min-h-14 px-1 py-1 rounded-lg interactive-press ${
                    active ? 'text-brand-ink font-bold' : 'text-ink-muted hover:text-ink font-normal'
                  }`;
                }}
              >
                {({ isActive }) => {
                  const active = item.matchMore ? isMoreActive : isActive;
                  return (
                    <>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-lg bg-brand-soft nav-mobile-pill-enter -z-10"
                        />
                      )}
                      <Icon
                        className={`w-5 h-5 shrink-0 nav-mobile-icon ${
                          active ? 'text-brand-ink nav-mobile-icon-active' : 'text-ink-muted'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-label mt-1">
                        {item.label}
                      </span>
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
