# Pendientes de Validación Agronómica

Este documento lista todas las recomendaciones actuales de **Mantaro Frost Alert** (`frontend/src/data/recomendaciones.ts`). Todas figuran actualmente en estado **`pendiente`** y con fuente **`Pendiente de documentar`**, por lo que deben ser revisadas y validadas por un ingeniero agrónomo especializado en el Valle del Mantaro antes de considerarlas recomendaciones técnicas validadas.

## Qué debe validar el especialista en cada ítem

1. Pertinencia agronómica por cultivo (papa, maíz, hortalizas, pastos) y etapa fenológica.
2. Horarios exactos recomendados (por ejemplo, `7:00 p. m.`, `10:00 p. m.`, `2:00 a. m.`) y condiciones de suelo/agua disponibles en la zona.
3. Fuente bibliográfica o institucional verificable (INIA, SENAMHI, manual técnico o protocolo regional) para reemplazar `"Pendiente de documentar"` y cambiar `estado` a `"validada"`.

---

## Tabla de recomendaciones por validar

| ID | Nivel de riesgo | Tipo de acción | Texto mostrado al agricultor | Motivo mostrado | Estado | Fuente |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `sev-riego` | Helada probable | `riego` | Enciende el riego por aspersión a las 2:00 a. m. | El agua libera calor al congelarse y ayuda a proteger las hojas. | `pendiente` | Pendiente de documentar |
| `sev-cobertura` | Helada probable | `cobertura` | Tapa los cultivos sensibles antes de las 7:00 p. m. | Las cubiertas evitan que el calor del suelo escape hacia el cielo. | `pendiente` | Pendiente de documentar |
| `sev-vigilancia` | Helada probable | `vigilancia` | Vigila las partes bajas desde las 10:00 p. m. | El aire frío pesa más y se acumula primero en las hondonadas. | `pendiente` | Pendiente de documentar |
| `prev-riego` | Precaución | `riego` | Mantén el suelo húmedo con un riego ligero en la tarde. | La tierra húmeda conserva mejor el calor que la tierra seca. | `pendiente` | Pendiente de documentar |
| `prev-cobertura` | Precaución | `cobertura` | Alista las mantas por si baja más la temperatura. | Tenerlas listas permite cubrir los surcos rápido si aparece escarcha. | `pendiente` | Pendiente de documentar |
| `prev-vigilancia` | Precaución | `vigilancia` | Revisa las parcelas bajas a las 10:00 p. m. | La escarcha suele aparecer primero en las zonas bajas del valle. | `pendiente` | Pendiente de documentar |
| `prev-manejo` | Precaución | `manejo` | Evita aplicar abonos foliares en días con aviso de frío. | Los brotes recién abonados se vuelven más tiernos frente al frío. | `pendiente` | Pendiente de documentar |
| `safe-manejo` | Sin riesgo | `manejo` | Trabaja con normalidad en tus cultivos durante la jornada. | No se esperan temperaturas de congelación que dañen el cultivo. | `pendiente` | Pendiente de documentar |
| `safe-riego` | Sin riesgo | `riego` | Mantén tu riego habitual sin medidas extra contra helada. | El clima nocturno se mantiene por encima del nivel de riesgo. | `pendiente` | Pendiente de documentar |
| `safe-vigilancia` | Sin riesgo | `vigilancia` | Consulta el nuevo aviso mañana a las 6:00 p. m. | Las noches despejadas pueden enfriar distinto de un día a otro. | `pendiente` | Pendiente de documentar |
