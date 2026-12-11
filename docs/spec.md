# Maquetador de folletos retail — Especificación v0.2
 
Editor web para maquetar folletos de supermercado. Primer caso: folleto "Imprecionante" de Vea Cencosud. Este documento reúne las decisiones tomadas y el plan de trabajo. Las reglas que el agente de código debe seguir siempre están resumidas en `AGENTS.md`.
 
## 1. Decisiones tomadas
 
- **Salida:** solo digital (PDF e imagen por página). A4 vertical. Sin sangrado ni CMYK.
- **Cliente:** Vea Cencosud, con varios temas o estéticas distintas.
- **Alcance inicial:** solo el modelo "Imprecionante" y sus tipos de módulo. Otros folletos más complejos quedan fuera por ahora.
- **Usuarios:** varias personas a la vez. Cada folleto puede asignarse a un usuario (edición por folleto con bloqueo, sin colaboración en tiempo real dentro del mismo folleto).
- **Maquetación:** grilla guiada con overrides puntuales, no edición libre tipo Figma.
- **Fuente de verdad:** el folleto es un único documento JSON (tema + páginas + módulos con referencias a productos + overrides). La interfaz y los agentes de IA editan ese mismo JSON.
- **Interfaz:** shadcn/ui con impronta SaaS, personalizada a medida. Textos en español rioplatense con voseo.
- **Herramientas:** prototipo inicial generado con v0; desarrollo continuo con Codex sobre un repositorio de GitHub; despliegue en Vercel.
 
## 2. Alcance
 
**Dentro:** editor con canvas de páginas, módulos en grilla, barra lateral de propiedades, base de productos, temas globales, cálculos automáticos de precios, validaciones, exportación PDF/PNG, asignación de folletos a usuarios.
 
**Fuera por ahora:** impresión, otros tipos de folleto, edición libre de elementos, colaboración en tiempo real dentro de un mismo folleto, publicación en la web de Vea.
 
## 3. Estructura del folleto de referencia
 
- Páginas de productos: grilla de 3 columnas × 4 filas (o 3×3 según el contenido).
- Tamaños de módulo: 1×1, 1×2 (vertical), 2×1 (horizontal).
- Variantes visuales de módulo: estándar (fondo claro, borde blanco) y destacada (borde de color).
- Módulos especiales: **combo** (2 productos, 1 precio), **Feria de fiambres** (6 ítems sin imagen, precio por 100 gr), **página de promociones** (contenido casi estático).
- Elementos globales: encabezado con título y vigencia, logo, leyendas legales al pie (con variantes, por ejemplo la de alcohol), sello "Exclusivo Vea Ahorro".
 
## 4. Modelo de datos
 
### Producto (base global, igual para todos los folletos)
 
| Campo | Notas |
|---|---|
| id | interno |
| ean13 | código de barras; hoy vacío en el CSV |
| brand | marca |
| name | nombre del producto, ej. "Mayonesa" |
| variety | varietal o sabor |
| packaging | envase, lista cerrada (Botella, Doypack, Paquete, Brik, Pote, Lata, Caja, Pouch, Sachet) |
| netContent | contenido neto (número) |
| unit | unidad, lista cerrada (gr, kg, ml, lt, un) |
| category | categoría |
| familyId | agrupa variedades del mismo producto |
| imageUrl | PNG transparente |
| vatPct | IVA, 21 por defecto, configurable por categoría |
 
### Folleto
 
- `id`, nombre, estado (borrador, en revisión, aprobado), asignado a, tema, vigencia desde/hasta, textos legales, formato de texto, páginas.
- **Página:** tipo (grilla, fiambres, estática), filas, columnas, módulos.
- **Módulo:** tipo, tamaño (columnas × filas) y posición en la grilla, variante visual, modo (individual o por variedades), productos, precio oferta, precio regular, leyenda de precio, unidades disponibles, overrides.
 
### Tema
 
Colores, tipografías, logo, estilo de página (fondo, encabezado, pie), estilos de módulo (radios, bordes, espaciados, tamaños de texto), estilo del precio y de los sellos, variantes de módulo. Se aplica a todo el folleto y se implementa con variables CSS.
 
## 5. Reglas de precios
 
Campos que se cargan por módulo: **precio oferta**, **precio regular**, **leyenda de precio**, **unidades disponibles**.
 
Campos calculados (verificados contra el folleto de referencia). Se pueden sobrescribir y queda marcado como override:
 
- **Sin impuestos** = precio regular ÷ (1 + IVA). Con 21%: $4190 → $3462,81.
- **Precio por kg / lt / 100 gr / un** = precio **regular** ÷ contenido neto convertido. Ej.: $4190 ÷ 0,39 kg = $10743,59 por kg; $1490 ÷ 0,5 kg = $2980 por kg.
 
**Leyendas de precio** (lista configurable):
 
- "Unidad": solo el precio.
- "Llevando 2, c/u" y "Llevando 3, c/u": la leyenda va arriba del precio en itálica negrita y "C/U" a la derecha del precio en tamaño menor.
 
**Pie del módulo:** `PRECIO REG. $X / SIN IMPUESTOS $Y / POR KG. $Z / STOCK N UN.`
 
**Lo que no se muestra en el folleto:** badges de descuento porcentual, precio regular tachado, etiquetas promocionales inventadas. El ahorro es solo un dato informativo del panel de propiedades.
 
### Validaciones (advertencias, no bloqueos)
 
El folleto de ejemplo tiene errores de carga manual que el sistema debería detectar:
 
- Precio regular vacío o en $0 (ej.: hamburguesas Cuisine & Co).
- Precio sin impuestos mayor al regular (ej.: termo, $38752,06 sobre un regular de $27490).
- Precio sin impuestos o precio por unidad copiado de otro producto (ej.: leche larga vida, botella Krea).
- Precio oferta mayor o igual al regular.
- Imagen o descripción faltante.
- Valores calculados que no coinciden con los cargados.
 
## 6. Textos del módulo
 
- **Título** = `{name} {brand}`. Ej.: "Leche larga vida La Serenísima".
- **Descripción** = `{variety}, {packaging abreviado}. {netContent} {unit}.` Ej.: "Vs. presentaciones, paq. 500 gr."
- Abreviaturas: BOT., DOY., PAQ., BRK., POT., LAT., CJA., PCH., SCH.; unidades GR., KG., ML., LT., UN.
- El formato (mayúsculas, abreviaturas, separadores) es una configuración **global del folleto** ("Formato de texto").
 
## 7. Variedades
 
Cada módulo tiene un modo: **individual** (1 producto) o **por variedades** (varios productos de la misma familia).
 
- En modo variedades, el título es común ("Café Dolca Ahorro"), la descripción lista los varietales ("Regular o suave, doy. 160 gr.") y la imagen muestra una por variedad.
- La familia se define por **marca + nombre + envase/peso**. Con el CSV actual ya se pueden armar así.
- Los EAN-13 cercanos son una **sugerencia**, no una regla: el prefijo de empresa identifica al fabricante, pero los códigos consecutivos no siempre son variantes. El sistema propone agrupaciones y el usuario confirma.
 
## 8. Base de productos
 
- Fuente inicial: `docs/reference/BaseDatos.csv` (aprox. 650 productos, 202 marcas, 42 categorías).
- Columnas actuales: ID de Drive, nombre de archivo, categoría, marca, título, descripción (cadena completa), link de imagen, fecha.
- Pendientes de limpieza: separar la descripción en variedad, envase y contenido neto; agregar EAN-13; mover las imágenes a un almacenamiento propio (los links de Drive son frágiles).
- A futuro: mantenimiento desatendido con IA (búsqueda en VTEX por API, limpieza de fondos de imágenes).
 
## 9. Pantalla del editor
 
- **Barra superior:** nombre del folleto, estado, guardado, deshacer/rehacer, zoom, exportar.
- **Panel izquierdo:** pestañas Páginas (miniaturas), Productos (buscador) y Módulos (tamaños para insertar).
- **Canvas central:** páginas A4 con zoom, grilla visible, módulos seleccionables, arrastrar para mover o reemplazar.
- **Panel derecho:** propiedades según la selección.
  - Módulo: tamaño, título, descripción, precio oferta, precio regular, leyenda, unidades disponibles, cálculo en vivo.
  - Folleto: nombre de la cadena, vigencia, tema, formato de texto, legales.
 
## 10. Fases
 
**Fase 1: editor MVP (sin backend)**
- Canvas, grilla 3×4 / 3×3, módulos 1×1, 1×2, 2×1.
- Carga del CSV y buscador de productos.
- Panel de propiedades con cálculos automáticos y leyendas.
- Un tema (Vea, amarillo y rojo) con variables globales.
- Réplica fiel del diseño del folleto original: encabezado, pie, módulos.
- Guardar y abrir el folleto como JSON; exportar PDF y PNG.
 
**Fase 2: control y temas**
- Varios temas editables y variantes de módulo.
- Módulos combo, Feria de fiambres y página estática.
- Validaciones, modo por variedades, importación de planilla de precios.
- ABM de productos y limpieza de la base.
 
**Fase 3: equipo y persistencia**
- Base de datos y almacenamiento de imágenes propios (por ejemplo Supabase).
- Usuarios, asignación de folletos, estados y bloqueo de edición por folleto.
- Historial de versiones.
 
**Fase 4: IA**
- Pipeline desatendido para completar la base desde VTEX.
- Agente que arma un borrador de folleto desde una planilla de precios.
- Agente revisor de errores.
 
## 11. Herramientas y flujo de trabajo
 
- **Código:** repositorio privado en GitHub. Codex trabaja en ramas y abre pull requests.
- **Publicación:** Vercel conectado al repositorio. Rama de producción: `main`. Cada PR genera una vista previa.
- **Planificación y especificaciones:** Claude. **Limpieza masiva de datos:** Qwen local.
- **Diseño de referencia:** hoja de tokens (colores, tipografías, espaciados) y prototipo en Figma o Paper.
 
## 12. Pendientes por definir
 
- Origen exacto de los precios (planilla de la cadena o carga manual) y su formato.
- Tipografías, logo y paleta oficiales de cada tema (a extraer del PDF de referencia).
- Lista de temas o estéticas que se necesitan además del actual.
- Regla de IVA por categoría (hoy se asume 21%).
- Nombre definitivo de la app.
- Incluir las tipografías en el repositorio en lugar de descargarlas desde Google Fonts.
