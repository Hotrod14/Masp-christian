# MASP · Compra de entradas (prototipo UX)

Prototipo navegable del flujo de compra de entradas del MASP, hecho para el Diplomado "Estrategia de UX y producto digital con IA" (UC, módulo Paulina Meyer).
Es un ejercicio de diseño: **precios, cupos, textos de error y reglas de cobro son simulados**. No se envía ni se guarda ningún dato real, y no se procesan pagos.

## Cómo verlo

Sitio estático, sin build ni dependencias que instalar.

- En línea: abre el enlace de Vercel (móvil o escritorio; en escritorio se muestra como marco de teléfono).
- En local: `npx serve .` o `python3 -m http.server` dentro de esta carpeta, y abre `http://localhost:3000` (o el puerto que indique).
  No abras los archivos con doble clic: el navegador bloquea parte de las funciones al usar `file://`.

## Flujo

`index.html` (Inicio) → `entradas.html` (Paso 1) → `pago.html` (Paso 2) → `confirmacion.html` (Paso 3)

- La selección (fecha, horario y cantidades) se guarda en el navegador (`localStorage`, clave `masp-sel`) y viaja entre pantallas.
  Si el navegador la bloquea, Pago y Confirmación muestran un ejemplo.
- Pix: el botón punteado "Solo prototipo: simular pago recibido" reemplaza al banco.
- En Confirmación, el botón sobre el check repite la animación (solo para revisar la microinteracción).

## Estados difíciles

`estados.html` reúne los 10 estados con su detalle de hand off, y enlaces para probar en vivo estos:

| Pantalla | Estado | Dirección |
|---|---|---|
| Pago | Datos de tarjeta (errores en campos) | `pago.html?estado=card` |
| Pago | El banco rechaza | `pago.html?estado=declined` |
| Pago | El banco no responde | `pago.html?estado=timeout` |
| Pago | Error de pago · Sin conexión · Quedan 2 min · Reserva expirada · Cargando | `pago.html?estado=error`, `offline`, `warning`, `expired`, `loading` |
| Confirmación | Pago recibido (pendiente) | `confirmacion.html?vista=pending` |
| Confirmación | No se muestran las entradas | `confirmacion.html?vista=noshow` |
| Confirmación | Sin cupo | `confirmacion.html?vista=soldout` |

Los estados del Paso 1 (fechas agotadas, tope de 9 por cuenta, no carga la disponibilidad, horario agotado mientras eliges) están documentados como maquetas en `estados.html`; en el prototipo vivo solo se ven el 19 dic agotado y el tope de 9.

## Documentación de diseño

`design.md`: flujo, tokens, componentes, estados, microinteracciones (con sus seis campos), accesibilidad, datos verificados frente a supuestos y notas de hand off.

## Estructura

```
index.html  entradas.html  pago.html  confirmacion.html  estados.html
css/site.css          marco de teléfono (centrado en escritorio, pantalla completa en celular)
js/dc-lite.js         mini motor de plantillas que usan las páginas ({{ valor }}, sc-if, sc-for)
vendor/morphdom.min.js  actualiza el DOM sin perder foco ni animaciones (MIT)
assets/               imágenes del Inicio
design.md  README.md
```

## Despliegue en Vercel

Proyecto estático: en Vercel, importa el repositorio, framework "Other", sin comando de build y con la raíz como directorio de salida.

## Pendiente / supuestos

- Moneda: todos los precios están en pesos chilenos (CLP) simulados, con el español como idioma por defecto.
- Datos del MASP verificados y no verificados: ver la sección 7 de `design.md`.
- Idiomas Pt y En: solo visuales, desactivados.
- Las imágenes del Inicio son de referencia para este ejercicio académico; confirma su origen y derechos antes de difundir el sitio.
