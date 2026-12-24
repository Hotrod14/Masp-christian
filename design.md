# design.md · MASP · Compra de entradas (propuesta UX)

Documento de diseño y hand off del flujo **Home → Entradas → Pago → Confirmación**, más su galería de estados difíciles. Es una propuesta de diseño para un ejercicio del diplomado: los precios, los cupos, los textos de error y las reglas de cobro son **simulados**, salvo donde se indica "verificado".

- Formato: móvil, marco de 390 px de ancho (Home: 375 px).
- Idioma: español. El selector "Es Pt En" es solo visual: Pt y En están desactivados.
- Fuente: Inter (400, 600, 700).
- Accesibilidad: WCAG 2.1 AA como criterio de trabajo.

---

## 1. Flujo y navegación

| Paso | Pantalla | Archivo | Salidas |
|---|---|---|---|
| 0 | Home | `index.html` | "Tickets" y "Reservar entrada" → Entradas |
| 1 | Entradas | `entradas.html` | "Continuar al pago" → Pago · "Volver" → Home |
| 2 | Pago | `pago.html` | "Volver" → Entradas · pantalla "Procesando tu compra…" (spinner, 2,2 s) → Confirmación automáticamente |
| 3 | Confirmación | `confirmacion.html` | "Volver al inicio" → Home |
| — | Estados difíciles | `estados.html` | Galería de referencia, sin navegación |

Selección entre pantallas: Entradas guarda fecha, horario y cantidades en el almacenamiento del navegador (clave `masp-sel`). Pago y Confirmación las leen para el resumen, el total, el botón de pago y el número de QR. Pago anota el método usado para el resumen de Confirmación. Si el almacenamiento no está disponible o no hay selección completa, usan un ejemplo (miércoles 16 dic 2026, 10:30, 1 Adulto · 1 Estudiante, $12.000, tarjeta). Al volver a Entradas se recupera la selección.

---

## 2. Tokens

### Color

| Token | Valor | Uso |
|---|---|---|
| Rojo marca | `#BB222B` | Acción principal, paso actual, enlaces, foco de marca |
| Rojo texto de error | `#8F1A21` | Texto de error sobre fondo rosado |
| Rojo fondo de error | `#FBE9EA` | Avisos y campos con error |
| Negro | `#000000` | Texto, bordes de 2 px, líneas |
| Blanco | `#FFFFFF` | Fondo |
| Celeste | `#DEF0FB` | Selección, información, ticket |
| Amarillo | `#FFE159` | Advertencia, decoración |
| Verde | `#33AE69` | Éxito, "Disponible", decoración |
| Gris texto | `#5B5B5B`, `#3D3D3D` | Texto secundario |
| Gris botón deshabilitado | `#767676` | Fondo con texto blanco |
| Gris contornos deshabilitados | `#9A9A9A` | Íconos y bordes de controles sin uso |
| Gris separador | `#D9D9D9` | Líneas de filas |
| Gris fondo | `#EDEDED`, `#F4F4F4` | Opciones agotadas, panel del prototipo |
| Skeleton | `#E3E3E3` | Carga |
| Pista de barra | `#E6E8EE` | Barra de espera |

### Tipografía (Inter)

| Uso | Tamaño / interlínea | Peso |
|---|---|---|
| Título de pantalla (h1) | 32 / 39 (Confirmación: 30 / 36; estados: 24 / 30) | 700 |
| Título de sección (h2) | 16 / 20 | 700 |
| Texto de cuerpo | 14 / 20 | 400 |
| Texto de apoyo | 13 / 18 | 400–600 |
| Etiqueta numerada ("01 -") | 11 / 14 | 700, rojo marca |
| Botón | 16 | 700 |
| Cantidad en el selector | 20 / 24 | 700 |
| Total | 28 / 32 | 700 |

### Espaciado y tamaños

- Margen lateral de pantalla: 16 px.
- Separaciones habituales: 8, 10, 12 y 16 px.
- Botón principal: 52 px de alto, ancho completo.
- Área táctil mínima: 44 × 44 px.
- Bordes: 2 px negro para tarjetas, cuadros de aviso y botones secundarios; 1 px `#D9D9D9` para separadores.
- Sin esquinas redondeadas. Excepciones: el punto de selección del método de pago y la barra de espera de "Pago recibido".

### Forma de marca

- **Octógono** para los controles circulares: `M14 4h16l10 10v16L30 40H14L4 30V14z` en 44 × 44, borde 2 px. Se usa en los botones "+", "−", anterior y siguiente, y en el ícono de compra confirmada (relleno verde `#33AE69`).
- **Cruz roja** de 22 px, trazo de 1 px, sobre las líneas horizontales. Va a la izquierda de la línea del título.
- **Rectángulo amarillo** de 20 × 24 px sobre la línea del título, a la derecha. **Cuadrado verde** de 27 × 26 px al final de la línea que cierra la sección de fecha.
- Etiquetas numeradas por pantalla: "01 -", "02 -", "03 -".

---

## 3. Componentes

**Encabezado de paso:** "Volver" (enlace de 44 px de alto) + "Paso N de 3". Barra de progreso de tres tramos (rojo = completado o actual, gris `#D9D9D9` = pendiente) con etiquetas centradas bajo cada tramo; el paso actual va en negrita y lleva `aria-current="step"`.

**Selector de idioma:** "Es" (activo, negro) · "Pt" · "En" (desactivados, gris). Grupo con `aria-label="Idioma"`. Solo visual.

**Chip de fecha:** 5 chips (Mié 16 a Dom 20). Estados: normal (borde negro), seleccionado (fondo celeste, borde negro, check verde), agotado/cerrado (gris, tachado, texto "Agotado" o "Cerrado"). Etiquetas "Gratis" (martes) y "Gratis 18h+" (viernes). Enlace "Ver calendario completo" abre un calendario de dos meses.

**Horario:** lista de opciones (`role="radiogroup"`), seis visibles y "Ver todos los horarios (N)". Estados: disponible ("Restantes N"), pocas ("Quedan N", bajo 30), agotado (gris, tachado, "Agotado"), seleccionado (celeste, borde rojo).

**Selector de cantidad:** filas por tarifa (Adulto $7.000, Estudiante $5.000, Niño/a $2.000, Tercera edad $2.000) con "−", cantidad y "+". Fila seleccionada con fondo celeste de borde a borde. Tope de 9 entradas por cuenta al día: al llegar, se deshabilitan todos los "+".

**Pie fijo de Entradas:** total, ícono de ticket con contador, resumen (fecha · horario · cantidad) y botón "Continuar al pago (N)". Deshabilitado (gris oscuro, texto blanco) con un texto que dice qué falta.

**Pago:** aviso de reserva con temporizador y "Extender 10 minutos" (máximo 2 veces), resumen de compra, método (Pix o Tarjeta), formulario de tarjeta o panel de Pix (QR de ejemplo, "Copiar código Pix"), casilla de términos y botón de pago.

**Confirmación:** n.º de reserva, carrusel de entradas con QR por persona (anterior/siguiente), resumen, "Descargar entrada (N)", "Descargar todas (2)", "Agregar al calendario", acordeones "Antes de tu visita" y "Política de cancelación".

---

## 4. Estados difíciles

Detalle completo, con disparador, acción y hand off, en `estados.html`.

| Id | Pantalla | Estado |
|---|---|---|
| E1 | Entradas | Fechas agotadas |
| E2 | Entradas | Tope de 9 entradas por cuenta al día |
| E3 | Entradas | No carga la disponibilidad |
| E4 | Entradas | Horario agotado mientras eliges |
| P1 | Pago | Datos de tarjeta inválidos |
| P2 | Pago | El banco rechaza el pago |
| P3 | Pago | El banco no responde |
| C1 | Confirmación | Pago recibido, entradas pendientes |
| C2 | Confirmación | No quedan entradas al confirmar |
| C3 | Confirmación | No se pueden mostrar las entradas |

Además, Pago incluye: cargando, quedan 2 minutos, error de pago, sin conexión, reserva expirada y "Procesando tu compra…" (spinner que lleva solo a Confirmación).

Reglas comunes:
- Todo error se dice con **texto + ícono o forma**, no solo con color.
- Un aviso por estado, con `role="alert"` (error) o `role="status"` (información).
- Siempre hay una salida clara y la selección del usuario se conserva.
- Errores de campo: `aria-invalid`, `aria-describedby`, resumen arriba con enlaces a cada campo.

---

## 5. Microinteracciones

Seis campos por cada una: **elemento, trigger, propiedad, valores, duración, easing**. Todas se anulan con `prefers-reduced-motion`.

| # | Elemento | Trigger | Propiedad | Valores | Duración | Easing |
|---|---|---|---|---|---|---|
| 1 | Check del chip de fecha (y junto al texto de fecha) | Elegir una fecha | opacity, scale | 0 → 1, 0,2 → 1 | 200 ms | ease-out |
| 2 | Lista de horarios | Elegir una fecha | opacity, clip-path, translateY | 0 → 1, inset(0 0 100% 0) → inset(0), −10 px → 0 | 300 ms, retraso 200 ms | ease-out |
| 3 | Cantidad y botón "+"/"−" | Pulsar "+" o "−" | translateY del número; translateY y scale del botón | número ±100 % → 0; botón 0 → 3 px, 1 → 0,82 → 1 | 300 ms | ease-out |
| 4 | Mini ticket y ícono del Total | Pulsar "+" | translate (arco), scale, rotate; icono scale, rotate | ticket 1,2 → 1,3 → 0,8, −14° → 0°; icono 1 → 1,45 → 0,92 → 1 | 350 ms; sello 300 ms con retraso 330 ms | ease-in-out; ease-out |
| 5 | Botón "Continuar al pago" | La selección queda completa | background-color, scale, box-shadow; flecha translateX | gris → rojo, 1 → 1,03 → 1, anillo 0 → 12 px que se desvanece; flecha 0 → 7 px → 0 | 300 ms | ease-out |
| 6 | Check de "Compra confirmada" | Entrar a Confirmación | stroke-dashoffset | 1,2 → 0 | 300 ms, retraso 100 ms | ease-out |
| 7 | Tarjeta de entradas | Entrar a Confirmación | opacity, translateY | 0 → 1, 32 px → 0 | 300 ms, retraso 400 ms | ease-out |
| 8 | Skeleton del Pago | Carga de datos | opacity | 1 → 0,45 → 1 | 1,4 s, infinita | ease-in-out |
| 9 | Barra de espera de "Pago recibido" | Estado de espera | left del tramo rojo | −30 % → 100 % | 1,2 s, infinita | linear (loader) |
| 10 | Calendario completo; info de Pix; QR/código de Pix; formulario de tarjeta | Pulsar "Ver calendario completo"; elegir Pix o tarjeta; generar código Pix | opacity | 0 → 1 | 300 ms | ease-out |
| 11 | Transición entre páginas (Home, Entradas, Pago, Confirmación) | Navegar con un enlace | opacity (fundido cruzado, View Transitions entre documentos; respaldo con fundido de 200 ms al salir y 250 ms al entrar) | 0 ↔ 1 | 250 ms | ease-in-out |
| 12 | Snackbar "Fuera de alcance para esta versión" | Pulsar un botón o enlace sin acción en el prototipo (menú, idiomas Pt/En, enlaces del Home, Suscribirme, descargar entradas, agregar al calendario) | opacity | 0 → 1 y de vuelta a 0 | 200 ms; visible 4 s | ease-out |
| 13 | Spinner "Procesando tu compra…" | Pago completado (tarjeta o Pix) | rotate (anillo con tramo rojo) | 0° → 360° | 0,8 s por vuelta, infinita; la pantalla dura 2,2 s y pasa sola a Confirmación | linear (loader) |

Desviaciones frente a la tabla de la clase (micro-feedback 100–200 ms; transición de elemento 200–300 ms):
- La #3 dura 300 ms, por encima del rango de micro-feedback.
- La #4 dura 350 ms, algo por encima del rango de transición de elemento.
- El skeleton (#8) hace un pulso de opacidad; la clase recomienda skeleton con shimmer.

Solo para el prototipo (no van a producción): el botón de repetir animación sobre el check de Confirmación, el botón punteado "Solo prototipo: simular pago recibido" y los paneles "SIMULAR ESTADO" de Pago y Confirmación.

---

## 6. Accesibilidad

- Contraste: texto normal ≥ 4,5:1. Los controles deshabilitados no se usan como único portador de información.
- Área táctil ≥ 44 × 44 px en botones, chips, "+/−", enlaces y selector de idioma.
- Foco visible: contorno negro de 3 px con separación de 2 px. En el botón de pago, doble anillo blanco y negro.
- Estados con `aria-pressed` (chips), `aria-checked` (horario, método, términos), `aria-expanded` (acordeones, calendario), `aria-live="polite"` (fecha, cantidades, totales, contador del carrusel), `aria-current="step"` (barra de progreso).
- Carrusel de entradas: `role="region"` con `aria-roledescription="carrusel"`, botones anterior/siguiente con etiqueta y contador "Entrada N de M".
- Los QR tienen texto alternativo y siempre se acompañan del código en texto.
- Se respeta `prefers-reduced-motion` en todas las animaciones.

---

## 7. Datos: qué es verificado y qué es supuesto

**Verificado con información pública del MASP:** acepta Pix, tarjetas, débito y Vale Cultura; reembolsos por Pix hasta 48 h; no hay reprogramación; las entradas valen para el horario elegido; gratuito martes 10–20 h (ingreso hasta 19 h) y viernes 18–21 h (ingreso hasta 20 h); miércoles a domingo 10–18 h (ingreso hasta 17 h); lunes cerrado; gratis hasta 10 años; entrada completa R$85 y media R$42; cancelación hasta 7 días después de la compra y con al menos 48 h de anticipación a la visita.

**Supuesto o simulado (por validar con el MASP):**
- Moneda decidida: pesos chilenos (CLP), porque el idioma por defecto es español. Precios de entradas simulados ($7.000, $5.000, $2.000).
- Sección "Amigo MASP" del Home: precios convertidos desde R$ 158 / 315 / 525 a CLP con un tipo de cambio aproximado de 167 CLP por real y redondeados a $500 ($26.500 / $52.500 / $87.500 al año). Son valores simulados, sin verificar con el MASP.
- Tope de 9 entradas por cuenta al día y el historial por cuenta ("Ya compraste 3…").
- Validación de un QR por entrada y plazo de vida del código Pix.
- Cupos por horario ("Restantes N", "Quedan N").
- Textos de error: "No se te cobrará, tu banco lo liberará", "Puede tardar hasta 15 minutos", "te enviaremos tus entradas por correo", "reservadas por 10 minutos".
- Criterio de edad de Niño/a ("menores de 10 años" en el prototipo).
- Envío de entradas por correo y descarga de entradas: solo se simulan.

---

## 8. Hand off para desarrollo

1. Validar en servidor: cupo por fecha y horario, tope de 9 por cuenta, precio y total. La pantalla nunca es la fuente de verdad.
2. Reserva temporal de 10 minutos con extensión limitada y aviso a los 2 minutos.
3. Clave de idempotencia por intento de pago; consultar el estado al recargar o volver.
4. Emisión de entradas asíncrona: sondear el estado y enviar por correo si pasan 30 segundos.
5. Mensajes de error sin códigos técnicos del banco, sin culpar al usuario.
6. Los elementos "solo prototipo" de la sección 5 no deben llegar a producción.

## Layout responsivo y scroll

- Ancho fluido: el viewport usa `width=device-width` y las páginas ocupan el 100 % del ancho; en escritorio el marco se centra a 390 px. Revisado sin scroll horizontal en 360, 393, 412 y 430 px.
- Un solo scroll vertical: el header (volver, paso, progreso y título) queda fijo arriba; el contenido y la barra inferior (Total / Pagar) se desplazan juntos al final de la página.

## Estado de la compra

- La selección se guarda en el navegador mientras se compra (Home, Entradas y Pago la comparten).
- Al completar el pago, la selección se borra: Home y Entradas arrancan vacíos. Solo se conserva una copia de la compra para mostrar la Confirmación, y esa copia se elimina al volver a Entradas.

---

## 9. Anotaciones de hand off: microinteracciones

### 9.1 Reglas generales

- **Qué se anima:** solo `opacity` y `transform` (más `clip-path`, `stroke-dashoffset` y `background-color` donde se indica). Ninguna animación cambia el layout (ancho, alto o márgenes), así que no hay saltos en el contenido.
- **Tokens de movimiento sugeridos:** `motion-fast` 200 ms (feedback y avisos), `motion-base` 300 ms (aparición de paneles y estados), `motion-page` 250 ms (cambio de página), `motion-loader` 0,8 a 1,4 s (solo bucles de carga). Easing: `ease-out` para entradas, `ease-in-out` para trayectos y fundidos cruzados, `linear` para loaders.
- **Movimiento reducido:** con `prefers-reduced-motion: reduce` se elimina toda animación; el estado final se muestra de inmediato. El spinner queda como anillo fijo y la transición de página no se aplica.
- **Las animaciones se reproducen al montar el elemento**, no al re-renderizar. En un framework: usar el montaje del componente (transición de entrada) y no depender de clases que se mantienen puestas.
- **Reiniciar una animación CSS** que debe repetirse (por ejemplo, el check al volver a elegir fecha): el prototipo alterna dos nombres de keyframes idénticos (`...A` / `...B`). En producción basta con cambiar la `key` del elemento o usar la Web Animations API.
- **Nada de esto bloquea al usuario:** ninguna animación impide pulsar, y ninguna supera los 350 ms salvo los loaders.

### 9.2 Ficha por microinteracción

| # | Dónde está en el código | Estados | Para producción |
|---|---|---|---|
| 1 | `entradas.html`, clase `.chk`, keyframes `chkIn` | Inicio: check invisible y a escala 0,2. Fin: visible a escala 1. | Debe reproducirse al elegir la fecha. Recomendación: no repetirlo al volver a una pantalla que ya tenía la fecha guardada. |
| 2 | `entradas.html`, clases `.unfold-a` y `.unfold-b`, keyframes `unfoldA/B` | Inicio: lista oculta con `clip-path` cerrado y desplazada 10 px hacia arriba. Fin: visible. Retraso de 200 ms para esperar el check. | El retraso es parte del diseño: primero se confirma la fecha, después aparecen los horarios. |
| 3 | `entradas.html`, método `tap()` con Web Animations API | El número entra desde abajo al sumar y desde arriba al restar; el botón se hunde 3 px y vuelve. | Mantener el número en un contenedor con `overflow: hidden` para que no se vea el desplazamiento. |
| 4 | `entradas.html`, método `tap()`, elementos `[data-fly]` y `[data-ticket-icon]` | Solo al sumar (no al restar). El mini ticket sale del "+", sube en arco y llega al ícono del Total; el ícono da el "sello" 330 ms después. | Calcular origen y destino con `getBoundingClientRect` en cada pulsación. Si el ícono no está visible, omitir la animación. |
| 5 | `entradas.html`, clases `.pay-ready` y `.pay-arrow`, keyframes `payIn` y `arrow` | Se dispara al pasar de selección incompleta a completa. Gris `#EDEDED` → rojo `#BB222B`, con un pulso de escala y un anillo que se desvanece. | No repetir el pulso si el botón ya estaba activo. |
| 6 | `confirmacion.html`, clases `.draw-a/.draw-b`, keyframes `drawA/B` | El trazo del check se dibuja de 1,2 a 0 de `stroke-dashoffset`. Retraso de 100 ms. | El SVG debe tener `pathLength="1"` para que los valores sean independientes del tamaño. |
| 7 | `confirmacion.html`, clases `.enter-a/.enter-b`, keyframes `enterA/B` | La tarjeta de entradas sube 32 px mientras aparece. Retraso de 400 ms para que el check se vea primero. | Aplicar solo a la primera carga de la pantalla. |
| 8 | `pago.html`, clase `.sk`, keyframes `sk` | Mientras cargan los métodos de pago. Pulso de opacidad en bucle. Termina cuando llegan los datos. | La clase recomienda shimmer; es una mejora pendiente. |
| 9 | `confirmacion.html`, clase `.slide`, keyframes `slide` | Barra indeterminada en el estado de espera de Pix. Se detiene al recibir el pago o al vencer. | Si hay progreso real (por ejemplo, tiempo restante), usar una barra determinada. |
| 10 | `css/site.css`, clase `.fade-in` | Se aplica al panel que aparece: calendario, info de Pix, QR de Pix y formulario de tarjeta. Solo opacidad, 0 a 1. | Mantener el foco en el botón que abrió el panel; el panel no debe robarlo. |
| 11 | `css/site.css`, regla `@view-transition { navigation: auto }` | Fundido cruzado de 250 ms al navegar. Respaldo en `js/dc-lite.js`: fundido de salida de 200 ms y de entrada de 250 ms. | En una SPA usar la View Transitions API del router. En sitio multipágina, mantener la regla CSS; la compatibilidad actual está en Chrome y Edge. |
| 12 | `js/dc-lite.js` (bloque "Snackbar") y `css/site.css`, id `#snackbar` | Aparece 200 ms, visible 4 s, desaparece 200 ms. Una sola instancia: una nueva pulsación reinicia el contador. Se coloca encima de la barra inferior para no tapar el botón de pago (en Pago por el atributo `[data-bottom-bar]`; en Entradas por la posición de la barra). | **Solo prototipo.** Marca lo que está fuera del alcance. No debe llegar a producción. Si se reutiliza el patrón para avisos reales, conservar `role="status"` y `aria-live="polite"`. |
| 13 | `pago.html`, clase `.spin`, keyframes `spin`; redirección en `renderVals()` | Se muestra al completar el pago y navega solo a Confirmación a los 2,2 s. Incluye un enlace de salida "Si no avanza, toca aquí". | Reemplazar los 2,2 s por el estado real del pago: avanzar cuando el servidor confirme, con un tiempo máximo y un mensaje si se excede. Conservar `role="status"`. |

### 9.3 Criterios de aceptación

1. Todas las animaciones respetan `prefers-reduced-motion`: con la preferencia activa no hay movimiento y la interfaz sigue siendo comprensible.
2. Ninguna microinteracción mueve el contenido que rodea (sin saltos de layout).
3. Las duraciones coinciden con la tabla de la sección 5; las desviaciones (#3, #4, #8) están documentadas arriba.
4. Los avisos (snackbar, spinner) se anuncian a lectores de pantalla mediante `role="status"`.
5. Ningún elemento animado queda inalcanzable por teclado mientras se anima.
