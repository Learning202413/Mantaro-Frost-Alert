# Regla de Bloqueo del Sistema Visual (Design Lock)

Nunca modifiques los colores, la tipografía ni la escala definidos en `DESIGN_SYSTEM.md` y `frontend/src/styles/tokens.css` salvo petición explícita del usuario.

- No uses valores `hex`, `rgb` ni fuentes fuera de los tokens aprobados.
- No uses fuentes monoespaciadas (`font-mono`, `Courier`, etc.) en ningún componente ni dato numérico.
- Solo se permiten los pesos `400` y `700` de `Atkinson Hyperlegible Next` (autoalojada, nunca por CDN) y los tamaños de la escala fija (`52px`, `28px`, `20px`, `18px`, `14px` mínimo absoluto).
- No uses `uppercase` ni `tracking-wide` / `tracking-wider`.
- El semáforo verde / amarillo / rojo (`risk-ok`, `risk-warn`, `risk-danger`) es de uso exclusivo para el estado de riesgo de helada y siempre debe ir acompañado de color + ícono + palabra.
- Todo texto sobre amarillo (`--risk-warn-solid`) debe usar `--color-on-warn` (`#2A2118`, nunca blanco).
- La identidad visual aprobada (**QASA WILLAY**, subtítulo `Alertas para el campo`, logos y favicons en `frontend/public/brand/` y `manifest.webmanifest`) queda bloqueada igual que los colores, la tipografía y la escala; no se modifica sin petición explícita del usuario.
- Los tokens y reglas de **Movimiento** definidos en `DESIGN_SYSTEM.md` (sección 6) y `frontend/src/styles/tokens.css` (`--dur-fast: 120ms`, `--dur-base: 200ms`, `--dur-slow: 320ms`, `--ease-out`, `--ease-in`, `--stagger: 60ms`, solo `transform`/`opacity` con excepciones de `grid-template-rows` y `stroke-dashoffset`, respeto estricto de `prefers-reduced-motion` y `.motion-reduced`) quedan bloqueados: no agregues librerías de animación, degradados ni bucles decorativos sin petición explícita del usuario.
- Los sistemas aprobados en `DESIGN_SYSTEM.md` para **Tema oscuro** (sección 7: `:root[data-theme="dark"]`, `--color-brand-ink`, `--color-border-strong`, filtro solo sobre teselas `osm`/`topo`), **Mano dominante** (sección 8: `data-hand="left"` sin `dir="rtl"`), **Lector inmersivo** (sección 9: `--reader-size-normal/large/xlarge`, controles `>= 56 px`, guion sobre `window.speechSynthesis` sin quechua) y **Ajustes** (sección 10: `/ajustes` con clave `"qasa-willay:settings"`) quedan bloqueados y solo cambian si el usuario lo pide explícitamente.
- Si una solicitud futura entra en conflicto con `DESIGN_SYSTEM.md`, informa al usuario y pide confirmación antes de cambiar los tokens.
