# Reglas Permanentes de UX — Mantaro Frost Alert

**Usuario:** agricultor del Valle del Mantaro, sin conocimientos técnicos, que usa celular de gama media/baja, a veces bajo sol y con internet débil.

1. **Móvil primero:** diseñar desde `360 px` de ancho y escalar a escritorio.
2. **Una pantalla = una pregunta principal.** La respuesta debe entenderse en 3 segundos.
3. **Lenguaje del campo:** prohibido mostrar siglas o términos técnicos al agricultor (`TT`, `HR`, `RF`, `EMA`, `ML`, `BD`, `IA`, `ms`, `UBIGEO`, `PostgreSQL`, "corte vespertino", "modelo dual", "geovisualizador"). Los datos técnicos solo existen en el "Modo técnico".
4. **Formatos únicos en toda la app:** decimal con punto (`1.2 °C`), fecha `dd/mm/aaaa` o `"dom 6 dic"`, hora de 12 h con `"p. m."` / `"a. m."`, zona horaria de Perú (`America/Lima`).
5. **Nunca truncar con `"…"` información importante.** Los textos se parten en varias líneas.
6. **Mayúsculas:** solo la primera letra de cada título/etiqueta (sin Title Case).
7. **Todo riesgo se comunica con color + icono + palabra.**
8. **Todo dato debe tener su unidad y su hora de actualización cuando aplique.**
9. **Estados obligatorios en cada pantalla:** cargando (esqueleto), vacío, error con mensaje humano y acción para reintentar, y sin conexión.
10. **Umbrales centralizados:** los umbrales de riesgo (`≤1 °C` helada probable, `≤2 °C` precaución, `>2 °C` sin riesgo) viven en **UNA sola constante central**; no los dupliques ni los cambies.
11. **Accesibilidad táctil y visual:** áreas táctiles mínimas `44x44 px`, foco visible, contraste mínimo `4.5:1`.
12. **Límite de alcance:** no cambies lógica de negocio, endpoints ni base de datos salvo que el prompt lo indique expresamente. Si algo requiere cambiar el backend, detente y avisa antes.
