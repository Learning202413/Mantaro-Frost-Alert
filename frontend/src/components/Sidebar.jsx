import React, { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { TEXTOS } from '@/i18n/textos.es';
import {
  PRIMARY_NAV_ITEMS,
  MORE_SUBNAV_ITEMS,
  MORE_SECTION_ROUTES
} from '@/config/navigation';
import { useViewTransitionNav } from '@/hooks/useViewTransitionNav';
import { usePwa } from '@/hooks/usePwa';

const LOGO_SESSION_KEY = 'qasa_logo_animated';

export default function Sidebar() {
  const { location, reducedMotion, handleNavTransition } = useViewTransitionNav();
  const { isInstalledApp } = usePwa();
  const visibleMoreItems = MORE_SUBNAV_ITEMS.filter(
    (item) => !item.browserOnly || !isInstalledApp
  );
  const isMoreSection = MORE_SECTION_ROUTES.includes(location.pathname);

  const navRef = useRef(null);
  const itemRefs = useRef({});
  const [indicator, setIndicator] = useState({ top: 0, height: 44, visible: false });

  // Logo aparece una sola vez por sesión con fade + scale .9 -> 1 (400 ms)
  const [animateLogoOnce] = useState(() => {
    try {
      if (sessionStorage.getItem(LOGO_SESSION_KEY) === '1') return false;
      sessionStorage.setItem(LOGO_SESSION_KEY, '1');
      return true;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const activePath =
      location.pathname === '/'
        ? '/'
        : PRIMARY_NAV_ITEMS.find((i) => i.path === location.pathname)?.path ||
          (MORE_SECTION_ROUTES.includes(location.pathname) ? location.pathname : null);

    const activeEl = activePath ? itemRefs.current[activePath] : null;
    if (!activeEl) return;

    const raf = requestAnimationFrame(() => {
      setIndicator({
        top: activeEl.offsetTop,
        height: activeEl.offsetHeight,
        visible: true
      });
    });

    return () => cancelAnimationFrame(raf);
  }, [location.pathname]);

  return (
    <aside className="hidden md:flex flex-col justify-between w-64 shrink-0 border-r border-line bg-surface h-screen sticky top-0 qw-sidebar">
      <div>
        {/* Marca */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-line bg-bg">
          <img
            src="/brand/logo-qasa-willay-96.png"
            srcSet="/brand/logo-qasa-willay-192.png 2x"
            alt=""
            className={`w-14 h-14 object-contain shrink-0 qw-logo ${animateLogoOnce ? 'logo-intro' : ''}`}
          />
          <div className="text-left min-w-0">
            <div className="text-card font-bold text-ink whitespace-nowrap">
              {TEXTOS.app.nombre}
            </div>
            <div className="text-label text-ink-muted font-normal">
              {TEXTOS.app.subtitulo}
            </div>
          </div>
        </div>

        {/* Navegación principal con barra indicadora deslizante de 4 px */}
        <nav ref={navRef} className="p-3 space-y-2 text-left relative" aria-label={TEXTOS.nav.ariaPrincipal}>
          {indicator.visible && (
            <span
              aria-hidden="true"
              className="hidden md:block absolute left-1 w-1 rounded-full bg-brand pointer-events-none qw-sidebar-indicator"
              style={{
                top: 0,
                height: `${indicator.height}px`,
                transform: `translateY(${indicator.top}px)`,
                transition: reducedMotion
                  ? 'opacity 100ms linear'
                  : 'transform var(--dur-base) var(--ease-out), opacity var(--dur-fast) var(--ease-out)'
              }}
            />
          )}

          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                ref={(el) => {
                  itemRefs.current[item.path] = el;
                }}
                to={item.path}
                end={item.end}
                onClick={(e) => handleNavTransition(e, item.path)}
                className={({ isActive }) =>
                  `flex items-center gap-3 min-h-11 px-3 py-2 rounded-lg text-body interactive-press ${
                    isActive
                      ? 'bg-brand-soft text-brand-ink border border-brand-ink font-bold'
                      : 'text-ink hover:bg-brand-soft border border-transparent font-normal'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0 text-brand-ink" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="pt-2 border-t border-line space-y-1">
            <NavLink
              ref={(el) => {
                itemRefs.current['/more'] = el;
              }}
              to="/more"
              onClick={(e) => handleNavTransition(e, '/more')}
              className={() =>
                `flex items-center gap-3 min-h-11 px-3 py-2 rounded-lg text-body interactive-press ${
                  location.pathname === '/more'
                    ? 'bg-brand-soft text-brand-ink border border-brand-ink font-bold'
                    : isMoreSection
                    ? 'bg-brand-soft text-brand-ink border border-line-strong font-bold'
                    : 'text-ink hover:bg-brand-soft border border-transparent font-normal'
                }`
              }
            >
              <MoreHorizontal className="w-5 h-5 shrink-0 text-brand-ink" aria-hidden="true" />
              <span>{TEXTOS.nav.mas}</span>
            </NavLink>

            <div className="ps-4 space-y-1">
              {visibleMoreItems.map((sub) => {
                const SubIcon = sub.icon;
                return (
                  <NavLink
                    key={sub.path}
                    ref={(el) => {
                      itemRefs.current[sub.path] = el;
                    }}
                    to={sub.path}
                    onClick={(e) => handleNavTransition(e, sub.path)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 min-h-11 px-3 py-2 rounded-lg text-label interactive-press ${
                        isActive
                          ? 'bg-brand-soft text-brand-ink border border-brand-ink font-bold'
                          : 'text-ink-muted hover:text-ink hover:bg-brand-soft border border-transparent font-normal'
                      }`
                    }
                  >
                    <SubIcon className="w-4 h-4 shrink-0 text-brand-ink" aria-hidden="true" />
                    <span>{sub.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Pie informativo */}
      <div className="p-4 border-t border-line text-left bg-bg space-y-1">
        <div className="text-label font-bold text-ink">
          {TEXTOS.app.nombre} · {TEXTOS.app.valle}
        </div>
        <p className="text-label text-ink-muted">
          {TEXTOS.app.region}
        </p>
      </div>
    </aside>
  );
}
