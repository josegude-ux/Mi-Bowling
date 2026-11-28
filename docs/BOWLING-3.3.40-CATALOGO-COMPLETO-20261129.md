# MI BOWLING 3.3.40 · Catálogo completo (bowwwl.com, uso autorizado)

Autorización: bowwwl.com autoriza descargar las fotos y usar los datos de las fichas, sin que la app parezca una copia de su web (respuesta recibida por el usuario el 28/11/2026 en su correo de empresa; no se guarda aquí).

Supabase (control-cargas-movil, autorizado por el usuario):
- `mibowling.catalogo_bolas` (ficha por bola), `mibowling.catalogo_log`; RLS sin políticas.
- `public.mibowling_catalogo_lista()` (solo miembros) y `public.mibowling_catalogo_guardar()` (solo service_role).
- Almacén privado `mibowling-catalogo` (lectura solo para miembros).
- Función `mibowling-catalogo`: una página (~100 bolas) por llamada, fotos pequeñas con pausas; solo miembros.

App:
- Mis bolas → Catálogo → «Catálogo completo». Primera vez: «Descargar catálogo» (17 páginas, unos minutos). Después «Actualizar catálogo».
- Diseño propio: buscador (nombre, marca, cobertura, núcleo), filtros de marca, cobertura, estado y orden; lista con foto, RG y diferencial; ficha con «Añadir a Mis bolas» (marca, modelo, tipo, notas técnicas y foto). Crédito discreto «Datos: bowwwl.com».
- Lista y fotos vistas guardadas en el móvil (sin conexión). Datos y fotos nunca en el repositorio público.
- Prueba: `tests/catalogo-completo-browser.cjs` (datos simulados).
