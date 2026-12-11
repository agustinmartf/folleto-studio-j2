# AGENTS.md — Maquetador de folletos retail

Instrucciones permanentes para cualquier agente de código (Codex) que trabaje en este repositorio. Leelas completas antes de cada tarea.

## 1. Qué es este proyecto

Aplicación web para maquetar folletos de ofertas de supermercados (cliente principal: Vea Cencosud), pensada como reemplazo del trabajo editorial manual en InDesign. La usan diseñadores y personas de marketing.

- Caso inicial: el folleto "Imprecionante" (referencia en `docs/reference/`).
- Salida: **solo digital** (PDF e imagen por página), A4 vertical. Sin impresión, sin sangrado, sin CMYK.
- Primera pantalla: el **editor** (páginas en un canvas, módulos en grilla, panel izquierdo de páginas/productos/módulos, panel derecho de propiedades).

## 2. Cómo trabajar con la persona que lo usa

- Es diseñador/a UI (Figma), **sin conocimientos de programación**. Explicá en español simple, sin jerga innecesaria.
- Hacé cambios chicos y enfocados. Una tarea por vez; no refactorices ni "mejores" cosas que no se pidieron.
- Al terminar, dejá un resumen corto: qué cambiaste, qué archivos tocaste y **cómo probarlo** (pasos concretos en la vista previa).
- Si algo es ambiguo o hay varias formas razonables de resolverlo, proponé 2-3 opciones y preguntá. No inventes reglas de negocio.
- Nunca borres datos de ejemplo o archivos de referencia sin avisar.

## 3. Stack y comandos

- Mantené el stack existente (generado con v0): Next.js, React, TypeScript, Tailwind y shadcn/ui, con pnpm. No cambies de framework ni agregues dependencias grandes sin consultar.
- Los comandos están en `package.json`. Antes de dar una tarea por terminada corré el chequeo de TypeScript y `pnpm build`, y reportá el resultado.
- Todo el texto de la interfaz va en **español rioplatense con voseo** ("Arrastrá", "Elegí", "Hacé clic"). Los identificadores del código van en inglés.
- No muestres texto técnico en la interfaz (nombres de archivos, variables CSS, etc.).

## 4. Arquitectura: el folleto es un documento JSON

- El folleto es **un único objeto JSON** (tema + páginas + módulos con referencias a productos + overrides). La interfaz lo edita y, a futuro, también lo editarán agentes de IA.
- Mantené el estado del folleto centralizado en un solo store, con funciones claras para cada acción (agregar página, mover módulo, cambiar precio, etc.) y con deshacer/rehacer.
- Los módulos se renderizan con HTML/CSS (no `<canvas>`), para poder exportar a PDF/PNG desde el mismo render.
- La maquetación es una **grilla guiada**: 3 columnas × 4 filas (o 3×3). Tamaños de módulo: 1×1, 1×2 (vertical), 2×1 (horizontal). Cada módulo admite overrides puntuales.

## 5. Modelo de datos de producto

Los datos del producto son siempre los mismos en cualquier folleto y están **separados en campos**:

- `ean13` (opcional por ahora), `brand` (marca), `name` (título/nombre del producto), `variety` (varietal o sabor), `packaging` (envase, lista cerrada), `netContent` (número), `unit` (unidad, lista cerrada), `category`, `imageUrl` (PNG transparente), `familyId` (agrupa variedades), `vatPct` (21 por defecto).
- Envases y abreviaturas: Botella=BOT., Doypack=DOY., Paquete=PAQ., Brik=BRK., Pote=POT., Lata=LAT., Caja=CJA., Pouch=PCH., Sachet=SCH.
- Unidades: gr (GR.), kg (KG.), ml (ML.), lt (LT.), un (UN.).

## 6. Textos del módulo (formato global)

- **Título** = `{name} {brand}`. Ej.: "Leche larga vida La Serenísima".
- **Descripción** = `{variety}, {packaging abreviado}. {netContent} {unit}.` Ej.: "Vs. presentaciones, paq. 500 gr."
- El formato (mayúsculas, uso de abreviaturas, separadores) es una configuración **global del folleto**, en "Formato de texto". Cambiarla actualiza todos los módulos.
- Un módulo puede mostrar un producto individual o una familia de variedades (varias imágenes, descripción "Regular o suave"). Esto llega en una fase posterior; no lo implementes salvo que se pida.

## 7. Precios: reglas de negocio

Campos que se cargan a mano por módulo: **precio oferta**, **precio regular**, **leyenda de precio**, **unidades disponibles**.

Campos calculados (se pueden sobrescribir a mano y queda marcado como override):

- **Sin impuestos** = precio regular ÷ (1 + IVA). Con 21%: $4190 → $3462,81.
- **Precio por kg / lt / 100 gr / un** = **precio regular** ÷ contenido neto convertido. (Se calcula sobre el precio regular, NO sobre el de oferta.) Ej.: $4190 ÷ 0,39 kg = $10743,59 por kg.

Leyendas de precio (lista configurable, fácil de ampliar):

- "Unidad": solo el precio.
- "Llevando 2, c/u" y "Llevando 3, c/u": la leyenda ("LLEVANDO 2") va arriba del precio en itálica negrita, y "C/U" a la derecha del precio en tamaño menor.

Pie de cada módulo (texto chico): `PRECIO REG. $X / SIN IMPUESTOS $Y / POR KG. $Z / STOCK N UN.`

### Validaciones (marcar como advertencia, no bloquear)

- Precio regular vacío o en 0.
- Precio sin impuestos mayor que el regular.
- Precio oferta mayor o igual al regular.
- Imagen o descripción faltante.
- Valores calculados que no coinciden con los cargados manualmente.

## 8. Lo que NO debe aparecer en el folleto

- Badges de descuento porcentual ("-21%").
- Precio regular tachado.
- Etiquetas rojas o textos promocionales inventados sobre el precio.
- El ahorro puede mostrarse únicamente como dato informativo en el panel de propiedades.

## 9. Terminología de la interfaz

- "Precio oferta" (no "promo"). "Unidades disponibles" (no "stock mínimo"). "Leyenda" (desplegable).
- Montos en formato es-AR. En el folleto original los precios no llevan separador de miles ($4190); dejalo configurable.

## 10. Temas y diseño

- Todos los colores, tipografías, radios, bordes y espaciados salen de **variables CSS / tokens**. No hardcodees valores de diseño dentro de los componentes.
- Un tema se aplica a todo el folleto y cambia colores, tipografías, branding y estilo de los módulos (espaciados, tamaños, variantes).
- Tema inicial a replicar: el del folleto Vea de `docs/reference/` (fondo amarillo, rojo oscuro y blanco, tarjetas con esquinas redondeadas, variante destacada con borde de color). Los tokens exactos se definirán a partir de la referencia de diseño; hasta entonces no los inventes: usá los existentes.
- La interfaz del editor usa shadcn/ui con estética SaaS limpia.

## 11. Flujo de trabajo con git

- No hagas commits directos a `main`. Trabajá en una rama y abrí un pull request con una descripción clara (qué, por qué, cómo probarlo).
- Commits chicos y con mensajes descriptivos.
- No modifiques ni borres `docs/reference/` ni los datos de ejemplo de referencia.
- No agregues claves, contraseñas ni datos privados al repositorio.

## 12. Fuera de alcance por ahora

Impresión (CMYK, sangrado), otros tipos de folleto además del "Imprecionante", edición libre de elementos, colaboración en tiempo real, login y usuarios, backend/base de datos real, scraping de productos e integración de IA. Si una tarea parece requerir alguna de estas cosas, avisá antes de hacerla.

## 13. Documentos de referencia

- `docs/spec.md`: especificación completa del proyecto (decisiones, modelo de datos, fases).
- `docs/reference/`: folleto original de ejemplo, capturas del prototipo y base de productos de muestra.
